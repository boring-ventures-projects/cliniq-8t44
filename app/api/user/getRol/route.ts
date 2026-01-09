// app/api/user/getRol/route.ts
import { createClient } from "@/lib/supabase/server"; // ✅ Server, no client
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient(); 
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Usuario no autenticado" },
        { status: 401 }
      );
    }

    const userData = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
    });

    if (!userData) {
      return NextResponse.json(
        { error: "Usuario no encontrado en la base de datos" },
        { status: 404 }
      );
    }

    return NextResponse.json(userData);

  } catch (error) {
    console.error("Error al obtener el rol:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}