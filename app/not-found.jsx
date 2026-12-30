import { Header } from "./[[...path]]/widgets";
import site from "../site.json";

export const metadata = { title: "Halaman tidak ditemukan — " + site.brand };

export default function NotFound() {
  return (
    <div className="portfolio">
      <Header />
      <main className="missing">
        <small><b>404</b> / Halaman tidak ditemukan</small>
        <h1>Tersesat?</h1>
        <p>Tautan ini sudah berubah atau halamannya belum tersedia.</p>
        <a className="profile-link" href="/">← Beranda</a>
        <a className="profile-link" href="/writeups">Writeups ↗</a>
      </main>
    </div>
  );
}
