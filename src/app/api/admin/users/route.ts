
import { NextResponse, connection } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  await connection();

  try {
    const cookieStore = await cookies();

    // Verify the currently logged-in user.
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
            } catch {
              // Cookie updates may not be available in this context.
            }
          },
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    // Only admins can access the user list.
    if (user.app_metadata?.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceKey) {
      throw new Error("Supabase service role key is missing.");
    }

    // Privileged client: used only on the server.
    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data, error } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 100,
    });

    if (error) {
      throw error;
    }

    const users = data.users.map((account) => ({
      id: account.id,
      email: account.email || "",
      full_name: account.user_metadata?.full_name || "",
      created_at: account.created_at,
      last_sign_in_at: account.last_sign_in_at || null,
      email_confirmed_at: account.email_confirmed_at || null,
    }));

    return NextResponse.json({
      success: true,
      total: users.length,
      users,
    });
  } catch (error) {
    console.error("Admin users API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve users.",
      },
      { status: 500 }
    );
  }
}
