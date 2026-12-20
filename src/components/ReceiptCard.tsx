import { Scissors } from 'lucide-react';

interface ReceiptCardProps {
  serialLabel: string;
}

export function ReceiptCard({ serialLabel }: ReceiptCardProps) {
  return (
    <section className="receipt-card font-receipt" aria-label={`Payment receipt ${serialLabel}`}>
      <div className="receipt-header">
        <h2 className="receipt-title-1">AZAD KASHMIR INSTITUTE</h2>
        <h3 className="receipt-title-2">OF INFORMATION TECHNOLOGY</h3>
        <p className="receipt-address">
          School Wali Gali, Near GOVT. Boys High School, Lower Muhalla, Hattian Bala, AJK
        </p>
      </div>

      <div className="receipt-subheader">
        <div className="receipt-sr-wrap">
          <span>Sr. No:</span>
          <span className="receipt-sr-line">
            <span className="receipt-sr-number font-serial">{serialLabel}</span>
          </span>
        </div>

        <div className="receipt-badge">Payment Receipt</div>

        <div className="receipt-date-wrap">
          <span>Date:</span>
          <span className="receipt-date-line" />
        </div>
      </div>

      <div className="receipt-fields">
        <div className="receipt-field-row">
          <span className="receipt-field-label">Received with Thanks from:</span>
          <span className="receipt-field-line" />
        </div>

        <div className="receipt-field-row">
          <span className="receipt-field-label">Rupees:</span>
          <span className="receipt-field-line" />
          <span className="receipt-rupees-box">Rs:</span>
        </div>

        <div className="receipt-field-row">
          <span className="receipt-field-label">Payment for:</span>
          <span className="receipt-field-line" />
        </div>
      </div>

      <div className="receipt-footer">
        <div className="receipt-footer-item receipt-footer-item--teacher">
          <span>Teacher’s Name:</span>
          <span className="receipt-footer-line" />
        </div>
        <div className="receipt-footer-item receipt-footer-item--time">
          <span>Class Time:</span>
          <span className="receipt-footer-line" />
        </div>
        <div className="receipt-footer-item receipt-footer-item--roll">
          <span>Roll No:</span>
          <span className="receipt-footer-line" />
        </div>
        <div className="receipt-footer-item receipt-footer-item--sig">
          <span>SIG:</span>
          <span className="receipt-footer-line" />
        </div>
      </div>
    </section>
  );
}

export function CutGuide() {
  return (
    <div className="cut-guide" aria-hidden="true">
      <Scissors className="cut-guide-icon" strokeWidth={2} />
      <div className="cut-guide-line" />
    </div>
  );
}
