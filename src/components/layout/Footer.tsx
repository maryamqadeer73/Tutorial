import { usePortfolioContent } from '../../context/ContentContext'

export default function Footer() {
  const { data } = usePortfolioContent()
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {data.settings.footerText || 'Creative Developer. Portfolio concept — all projects are fictional.'}
      </p>
    </footer>
  )
}
