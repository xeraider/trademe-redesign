import styles from '../styles/Footer.module.css';

const footerSections = [
  {
    title: 'Marketplace',
    links: ['Latest deals', 'Stores', 'Closing soon', '$1 reserve', 'Home & living'],
  },
  {
    title: 'Property',
    links: ['Property news & guides', 'Sold properties', 'Open homes', 'OneHub for agents', 'Find a real estate agent'],
  },
  {
    title: 'Motors',
    links: ['Cars for sale', 'Motorbikes for sale', 'Buying & selling advice', 'Dealer news & info', 'Sell my car'],
  },
  {
    title: 'Jobs',
    links: ['Browse job categories', 'Careers advice', 'JobSmart', 'Advertisers advice', 'Salary guide'],
  },
  {
    title: 'Services',
    links: ['Trades', 'Domestic services', 'Events & entertainment', 'Health & wellbeing', 'List my services'],
  },
  {
    title: 'Community',
    links: ['Help', 'Announcements', 'Trust & safety', 'Seller information', 'Help centre community'],
  },
];

const partnerSites = [
  'Trade Me Insurance', 'homes.co.nz', 'MotorWeb', 'CarExpert', 'Holiday Houses', 'FindSomeone',
];

const legalLinks = [
  'Desktop site', 'About us', 'Careers', 'News', 'Advertise', 'Privacy policy', 'Terms & conditions', 'Contact us',
];

const socialLinks = ['TT', 'IG', 'f', 'in', 'YT'];

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.footerInner}>
      <div className={styles.brandRow}>
        <img src="/assets/trademe-logo.png" alt="Trade Me" />
      </div>

      <div className={styles.footerSections}>
        {footerSections.map((section) => (
          <section className={styles.footerColumn} key={section.title}>
            <h2>{section.title}</h2>
            <ul>
              {section.links.map((link) => <li key={link}>{link}</li>)}
            </ul>
          </section>
        ))}
      </div>

      <div className={styles.mobileSections}>
        {footerSections.map((section) => (
          <details key={section.title}>
            <summary>{section.title}</summary>
            <ul>{section.links.map((link) => <li key={link}>{link}</li>)}</ul>
          </details>
        ))}
      </div>

      <nav className={styles.partnerSites} aria-label="Partner sites">
        {partnerSites.map((site) => <span key={site}>{site}</span>)}
      </nav>

      <div className={styles.bottomRow}>
        <span className={styles.copyright}>© 2026 Trade Me Limited</span>
        <nav className={styles.legalLinks} aria-label="Legal links">
          {legalLinks.map((link) => <span key={link}>{link}</span>)}
        </nav>
        <nav className={styles.socialLinks} aria-label="Social media">
          {socialLinks.map((link) => <span key={link}>{link}</span>)}
        </nav>
      </div>
    </div>
  </footer>
);

export default Footer;
