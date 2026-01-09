'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

interface KnowledgeUploadProps {
    clinicId: string
}

export default function KnowledgeUpload({ clinicId }: KnowledgeUploadProps) {
    const [text, setText] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<string | null>(null)

    async function handleUpload(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setResult(null)
        try {
            let res: Response
            if (file) {
                const form = new FormData()
                form.append('file', file)
                res = await fetch(`/api/clinic/${clinicId}/knowledge`, { method: 'POST', body: form })
            } else if (text.trim()) {
                res = await fetch(`/api/clinic/${clinicId}/knowledge`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text, source: 'settings-ui' })
                })
            } else {
                setResult('Proporciona texto o archivo')
                return
            }
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Error')
            setResult(`Cargado: ${data.inserted || 0} chunks`)
            setText('')
            setFile(null)
        } catch (err: any) {
            setResult(err.message || 'Error')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Base de conocimiento</CardTitle>
                <CardDescription>Sube texto o archivos (.txt/.md) para RAG</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleUpload} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Texto</Label>
                        <Textarea rows={5} value={text} onChange={e => setText(e.target.value)} placeholder="Pega contenido aquí..." />
                    </div>
                    <div className="space-y-2">
                        <Label>Archivo (.txt/.md)</Label>
                        <Input type="file" accept=".txt,.md,text/plain,text/markdown" onChange={e => setFile(e.target.files?.[0] || null)} />
                    </div>
                    <div className="flex gap-2">
                        <Button type="submit" disabled={loading}>{loading ? 'Cargando…' : 'Subir'}</Button>
                        {result && <span className="text-sm text-muted-foreground">{result}</span>}
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}


