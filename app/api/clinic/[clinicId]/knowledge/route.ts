import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'

function chunkText(text: string, chunkSize = 1200, overlap = 200): string[] {
    const clean = text.replace(/\s+$/g, '').replace(/\r/g, '')
    const chunks: string[] = []
    let i = 0
    while (i < clean.length) {
        const end = Math.min(i + chunkSize, clean.length)
        chunks.push(clean.slice(i, end))
        if (end === clean.length) break
        i = end - overlap
    }
    return chunks
}

async function embedTexts(texts: string[], apiKey: string, model = 'text-embedding-3-small'): Promise<number[][]> {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            input: texts,
            model,
        }),
    })
    if (!res.ok) {
        const err = await res.text()
        throw new Error(`OpenAI embeddings error: ${res.status} ${err}`)
    }
    const json = await res.json()
    return json.data.map((d: any) => d.embedding as number[])
}

export async function POST(req: NextRequest, { params }: any) {
    try {
        const organizationId = params.clinicId as string
        if (!organizationId) {
            return NextResponse.json({ error: 'clinicId requerido' }, { status: 400 })
        }

        const contentType = req.headers.get('content-type') || ''
        let source = 'manual'
        let text = ''

        if (contentType.includes('application/json')) {
            const body = await req.json()
            text = (body.text as string) || ''
            source = body.source || 'manual'
        } else if (contentType.includes('multipart/form-data')) {
            const form = await req.formData()
            const file = form.get('file') as File | null
            if (!file) {
                return NextResponse.json({ error: 'Archivo no encontrado (campo file)' }, { status: 400 })
            }
            if (file.type === 'text/plain' || file.type === 'text/markdown') {
                text = await file.text()
                source = file.name
            } else {
                return NextResponse.json({ error: 'Solo .txt/.md soportados por ahora' }, { status: 415 })
            }
        } else {
            const body = await req.text()
            text = body
        }

        if (!text || !text.trim()) {
            return NextResponse.json({ error: 'Texto vacío' }, { status: 400 })
        }

        const OPENAI_API_KEY = process.env.OPENAI_API_KEY
        if (!OPENAI_API_KEY) {
            return NextResponse.json({ error: 'Falta OPENAI_API_KEY' }, { status: 500 })
        }

        const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
        const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
        if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
            return NextResponse.json({ error: 'Faltan credenciales de Supabase' }, { status: 500 })
        }

        const chunks = chunkText(text)
        const embeddings = await embedTexts(chunks, OPENAI_API_KEY, process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small')

        const supabase = createSupabaseClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
        const rows = chunks.map((c, idx) => ({
            id: crypto.randomUUID(),
            organizationId,
            content: c,
            embedding: embeddings[idx],
            source,
        }))

        const { error } = await supabase.from('clinic_knowledge').insert(rows)
        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ success: true, inserted: rows.length })
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Error procesando documento' }, { status: 500 })
    }
}


