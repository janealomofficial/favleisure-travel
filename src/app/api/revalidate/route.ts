import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  const validSecret =
    Boolean(process.env.REVALIDATE_SECRET) &&
    secret === process.env.REVALIDATE_SECRET;

  let isStaff = false;
  if (!validSecret && isSupabaseConfigured()) {
    try {
      const supabase = createSupabaseServerClient();
      const { data: userRes } = await supabase.auth.getUser();
      if (userRes.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userRes.user.id)
          .maybeSingle();
        isStaff = profile?.role === "admin" || profile?.role === "editor";
      }
    } catch {
      isStaff = false;
    }
  }

  if (!validSecret && !isStaff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidatePath("/", "layout");
  revalidatePath("/destinations", "layout");
  revalidatePath("/tours", "layout");
  revalidatePath("/blog", "layout");
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ revalidated: true });
}
