"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ProtectedRoute } from "@/app/auth-guards";

type Note = { id: number; title: string; content: string; updated_at: string };
export default function NotePage() {
  return <ProtectedRoute><NoteContent/></ProtectedRoute>;
}

function NoteContent() {
  const id = typeof window === "undefined" ? "__note__" : decodeURIComponent(window.location.pathname.split("/").filter(Boolean).at(-1) || "");
  const [note, setNote] = useState<Note | null>(null), [editing, setEditing] = useState(false), [title, setTitle] = useState(""), [content, setContent] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(true);
  useEffect(() => { api<Note>(`/notes/${id}`).then(n => { setNote(n); setTitle(n.title); setContent(n.content); }).catch(e => setError(e.message)).finally(() => setBusy(false)); }, [id]);
  const cancel = () => { if (note) { setTitle(note.title); setContent(note.content); } setEditing(false); };
  const save = async () => { try { const updated = await api<Note>(`/notes/${id}`, { method: "PATCH", body: JSON.stringify({ title, content }) }); setNote(updated); setEditing(false); setError(""); } catch (e) { setError((e as Error).message); } };
  const exportPdf = async () => { if (!note) return; const blob = makePdf(note.title, note.content); const file = new File([blob], `${safeFilename(note.title)}.pdf`, { type: "application/pdf" }); try { if (navigator.canShare?.({ files: [file] }) && navigator.share) await navigator.share({ title: note.title, files: [file] }); else { const url=URL.createObjectURL(blob); const a=document.createElement("a");a.href=url;a.download=file.name;a.click();URL.revokeObjectURL(url); } } catch (e) { if ((e as Error).name !== "AbortError") setError("Could not share this PDF. Try exporting it again."); } };
  if (busy) return <main className="note-document loading">Opening your note…</main>;
  if (!note) return <main className="note-document"><a className="text-link" href="/app?view=notes">? Back to Notes</a><p>{error || "Note not found."}</p></main>;
  return <main className="note-document"><div className="note-document-nav"><a className="text-link" href="/app?view=notes">? Back to Notes</a><div>{editing ? <><button className="button-outline" onClick={cancel}>Cancel</button><button className="button button-sm" onClick={()=>void save()}>Save</button></> : <><button className="button-outline" onClick={exportPdf}>Share / Export PDF</button><button className="button button-sm" onClick={()=>setEditing(true)}>Edit</button></>}</div></div>{error&&<div className="error-banner">{error}</div>}<article className="note-paper">{editing ? <><input className="note-title-input" value={title} onChange={e=>setTitle(e.target.value)} maxLength={255} aria-label="Note title"/><textarea className="note-content-input" value={content} onChange={e=>setContent(e.target.value)} aria-label="Note content"/></> : <><h1>{note.title}</h1><div className="note-updated">Updated {new Date(note.updated_at).toLocaleDateString()}</div><div className="note-reading">{note.content}</div></>}</article></main>;
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!)); }
function safeFilename(value:string){return (value.trim().replace(/[^a-z0-9-_]+/gi,"-").replace(/^-|-$/g,"")||"daymark-note").slice(0,80)}
function makePdf(title:string,content:string){
  const clean=(s:string)=>s.normalize("NFKD").replace(/[^\x20-\x7E]/g,"?").replace(/([\\()])/g,"\\$1");
  const wrap=(s:string,max:number)=>{const words=s.split(/\s+/);const lines:string[]=[];let line="";for(const word of words){if(!line)line=word;else if((line+" "+word).length<=max)line+=" "+word;else{lines.push(line);line=word}}if(line)lines.push(line);return lines.length?lines:[""]};
  const paragraphs=content.replace(/\r/g,"").split("\n");const lines=paragraphs.flatMap(p=>p?wrap(clean(p),88):[""]);const pageLines=lines.reduce<string[][]>((pages,line)=>{if(!pages.length||pages[pages.length-1].length>=47)pages.push([]);pages[pages.length-1].push(line);return pages},[[]]);
  const objects:string[]=[];const add=(v:string)=>{objects.push(v);return objects.length};const catalog=add("");const pagesObj=add("");const font=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");const pageIds:number[]=[];
  pageLines.forEach((pg,pi)=>{let text="BT\n/F1 10 Tf\n50 790 Td\n";if(pi===0){text+=`/F1 18 Tf\n(${clean(title)}) Tj\n0 -32 Td\n/F1 10 Tf\n`; }pg.forEach((line,i)=>{text+=`(${line}) Tj\n0 -15 Td\n`});text+="ET";const stream=add(`<< /Length ${text.length} >>\nstream\n${text}\nendstream`);pageIds.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${stream} 0 R >>`))});
  objects[catalog-1]=`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;objects[pagesObj-1]=`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;let pdf="%PDF-1.4\n";const offsets=[0];objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`});const xref=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;for(let i=1;i<offsets.length;i++)pdf+=`${String(offsets[i]).padStart(10,"0")} 00000 n \n`;pdf+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;return new Blob([pdf],{type:"application/pdf"});
}
