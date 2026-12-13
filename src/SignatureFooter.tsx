import SignatureWave from './SignatureWave';
import './signature-footer.css';

const year = new Date().getFullYear();

export default function SignatureFooter({ homeHref = '/', howHref = '/#how' }: { homeHref?: string; howHref?: string }) {
  return (
      <footer className="signature-footer" id="footer">
        <div className="signature-wrap">
          <div className="signature-stage">
            <SignatureWave />
          </div>
          <nav className="signature-nav" aria-label="Footer">
            <a className="studio-link" href="https://app.earcut.com">Open Studio <span aria-hidden="true">↗</span></a>
            <div className="signature-links">
              <a href={howHref}>How it works</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
            </div>
          </nav>
          <div className="signature-bottom">
            <a className="signature-home" href={homeHref} aria-label="Earcut home">Earcut</a>
            <span>© {year} Earcut</span>
          </div>
        </div>
      </footer>
  );
}
