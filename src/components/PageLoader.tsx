import isoLogo from '../assets/IsoLogo.png'
import './PageLoader.css'

export default function PageLoader() {
  return (
    <div className="page-loader">
      <div className="page-loader__card">
        <img src={isoLogo} alt="Aroma" className="page-loader__logo" />
        <div className="page-loader__dots">
          <span /><span /><span />
        </div>
      </div>
    </div>
  )
}
