import './globals.css'

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: 'sans-serif', background: '#f8f8f8', minHeight: '100vh', margin: 0 }}>
        <header style={{ background: '#222', color: '#fff', padding: '16px 0', textAlign: 'center', marginBottom: 32 }}>
          <h2 style={{ margin: 0, fontWeight: 700 }}>Restoran Yusa</h2>
        </header>
        <main style={{ minHeight: '80vh' }}>{children}</main>
        <footer style={{ background: '#222', color: '#fff', textAlign: 'center', padding: 12, marginTop: 32 }}>
          <small>&copy; {new Date().getFullYear()} Restoran Yusa</small>
        </footer>
      </body>
    </html>
  )
}
