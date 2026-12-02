import { Container } from './Container'

export function Header() {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex h-[68px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-field font-bold text-white bg-[#213B32]">
            <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="16" cy="16" r="5" />
              <path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1" />
            </svg>
          </span>
          daylight
        </a>
        <nav aria-label="Main" className="flex gap-6 font-medium text-zinc-700">
          <a href="#products" className="hover:text-ink">
            Products
          </a>
          <a href="#add" className="hover:text-ink">
            Add product
          </a>
          <a href="#list" className="hover:text-ink">
            List of Products
          </a>
          <a href="/admin/login" className="hover:text-ink">
            Login
          </a>
        </nav>
      </Container>
    </header>
  )
} 
