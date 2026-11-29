import fs from "node:fs";
import path from "node:path";

const read = p => fs.readFileSync(p, "utf8");
const write = (p,s) => fs.writeFileSync(p,s,"utf8");
const configPath="admin/config.yml";
const adminPath="admin/index.html";
if(!fs.existsSync(configPath)||!fs.existsSync(adminPath)) throw new Error("admin/config.yml veya admin/index.html bulunamadi.");
let cfg=read(configPath);
if(!cfg.includes('name: "seo_title"') && !cfg.includes('name: seo_title')){
  const marker = /(^\s*-\s*\{?\s*label:\s*["']?(?:Başlık|Baslik|Title)["']?[^\n]*\n)/m;
  const fields=`
              - {label: "SEO başlığı", name: "seo_title", widget: "string", required: false, hint: "Boşsa normal başlık kullanılır. Önerilen: 50-65 karakter."}
              - {label: "Meta açıklaması", name: "meta_description", widget: "text", required: false, hint: "Boşsa yayın özeti kullanılır. Önerilen: 140-165 karakter."}
              - {label: "Google'da dizine açık", name: "indexable", widget: "boolean", default: true, required: false, hint: "Kapatılırsa sayfaya noindex, nofollow eklenir."}
              - {label: "Ana aktörler - toplu giriş", name: "actors_bulk", widget: "text", required: false, hint: "Her satıra bir aktör yaz. Madde işareti ve noktalı virgül de kabul edilir."}
              - {label: "Temel kavramlar - toplu giriş", name: "concepts_bulk", widget: "text", required: false, hint: "Her satıra bir kavram yaz."}
              - {label: "Tematik etiketler - toplu giriş", name: "tags_bulk", widget: "text", required: false, hint: "Her satıra bir etiket yaz."}
              - {label: "İlgili ülkeler - toplu giriş", name: "related_countries_bulk", widget: "text", required: false, hint: "Her satıra bir ülke yaz."}
              - {label: "İlgili yayın slugları - toplu giriş", name: "related_publications_bulk", widget: "text", required: false, hint: "Her satıra bir yayın slugı yaz."}
              - {label: "Kaynaklar - toplu giriş", name: "references_bulk", widget: "text", required: false, hint: "Her satır: Başlık | Kurum | URL | YYYY-AA-GG. Yalnız URL de kabul edilir."}
`;
  if(marker.test(cfg)) cfg=cfg.replace(marker, `$1${fields}`);
  else throw new Error("Yayin koleksiyonundaki Baslik alani bulunamadi; config degistirilmedi.");
  write(configPath,cfg);
}
fs.mkdirSync('admin', {recursive:true});
fs.copyFileSync('admin-bulk-tools-v29.js','admin/admin-bulk-tools-v29.js');
fs.copyFileSync('admin-clean-v29.css','admin/admin-clean-v29.css');
let html=read(adminPath);
html=html.replace(/\s*<script[^>]+admin-bulk-tools-v29\.js[^>]*><\/script>/g,'').replace(/\s*<link[^>]+admin-clean-v29\.css[^>]*>/g,'');
html=html.replace('</head>','  <link rel="stylesheet" href="/admin/admin-clean-v29.css?v=29">\n</head>');
html=html.replace('</body>','  <script src="/admin/admin-bulk-tools-v29.js?v=29"></script>\n</body>');
write(adminPath,html);
let build=read('scripts/build.mjs');
if(!build.includes('// V29 SEO post-build guard')) build += '\n\n'+read('v29-build-patch.txt')+'\n';
write('scripts/build.mjs',build);
console.log('V29 kuruldu: SEO alanlari, toplu admin girisi ve admin navigasyon temizligi eklendi.');
