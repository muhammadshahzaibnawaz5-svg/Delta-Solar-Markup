import React, { useMemo, useState } from 'react';
import { Plus, UserCheck } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import type { EnquiryType, IntakeChannel, TicketCategory } from '../types/crm';
import { INPUT_CLS, LABEL_CLS, PopupModal } from './ui/CrmUi';

const CHANNELS: IntakeChannel[] = [
  'Walk-in',
  'Phone Call',
  'Meta Facebook',
  'Meta Instagram',
  'TikTok',
  'Dealer',
  'Referral',
  'Exhibition',
  'WhatsApp',
];

const ENQUIRY_TYPES: Array<EnquiryType | 'Unspecified'> = [
  'Domestic',
  'Commercial',
  'Industrial',
  'BESS',
  'OMN',
  'Complaint',
  'Upsell',
  'Unspecified',
];

const COMPLAINT_CATEGORIES: TicketCategory[] = [
  'Inverter',
  'Panels',
  'Battery',
  'Net-metering',
  'Billing',
  'Monitoring',
  'Cleaning',
  'Other',
];

export const NewEnquiryModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSubmitted?: (res: { outcome: string; recordId?: string }) => void;
}> = ({ open, onClose, onSubmitted }) => {
  const { people, leads, submitIntakeEnquiry, openLeadWorkspace } = useCrm();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Lahore');
  const [channel, setChannel] = useState<IntakeChannel>('Walk-in');
  const [campaign, setCampaign] = useState('Direct Walk-in');
  const [requestedType, setRequestedType] = useState<EnquiryType | 'Unspecified'>('Domestic');
  const [monthlyBillPkr, setMonthlyBillPkr] = useState('85000');
  const [roofType, setRoofType] = useState('Flat Concrete');
  const [notes, setNotes] = useState('');
  const [complaintCategory, setComplaintCategory] = useState<TicketCategory>('Inverter');
  const [customCategoryLabel, setCustomCategoryLabel] = useState('');

  const phoneDigits = phone.replace(/\D/g, '');
  const duplicateMatch = useMemo(() => {
    if (phoneDigits.length < 7) return null;
    const tail = phoneDigits.slice(-9);
    const person = people.find((p) => p.phoneNormalized.replace(/\D/g, '').endsWith(tail));
    if (!person) return null;
    const activeLead = leads.find(
      (l) => l.personId === person.id && l.stage !== 'Won' && l.stage !== 'Lost'
    );
    return { person, activeLead };
  }, [phoneDigits, people, leads]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (requestedType === 'Complaint' && complaintCategory === 'Other' && !customCategoryLabel.trim()) {
      return;
    }
    const res = submitIntakeEnquiry({
      name,
      phone,
      email,
      city,
      channel,
      campaign,
      requestedType,
      monthlyBillPkr: Number(monthlyBillPkr) || 60000,
      roofType,
      notes,
      complaintCategory,
      customCategoryLabel,
    });
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setCustomCategoryLabel('');
    onSubmitted?.(res);
    onClose();
  };

  return (
    <PopupModal open={open} onClose={onClose} title="New Enquiry" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {duplicateMatch && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F58220]/35 bg-[#FFF8F2] px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <UserCheck className="h-4 w-4 shrink-0 text-[#F58220]" />
              <div>
                <span className="font-semibold text-[#333333]">{duplicateMatch.person.name}</span>
                <span className="ml-1.5 text-[#808080]">
                  {duplicateMatch.activeLead ? `· Open ${duplicateMatch.activeLead.id}` : '· Existing contact'}
                </span>
              </div>
            </div>
            {duplicateMatch.activeLead && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openLeadWorkspace(duplicateMatch.activeLead!.id);
                }}
                className="font-semibold text-[#C51E27] hover:underline"
              >
                Open
              </button>
            )}
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLS}>Name / Company *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tariq Mahmood"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Phone *</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0300-1234567"
              className={`${INPUT_CLS} font-mono`}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@domain.pk"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>City *</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLS}>
              <option value="Lahore">Lahore</option>
              <option value="Karachi">Karachi</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Faisalabad">Faisalabad</option>
              <option value="Multan">Multan</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Channel *</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as IntakeChannel)}
              className={INPUT_CLS}
            >
              {CHANNELS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Type *</label>
            <select
              value={requestedType}
              onChange={(e) => setRequestedType(e.target.value as EnquiryType | 'Unspecified')}
              className={INPUT_CLS}
            >
              {ENQUIRY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Campaign</label>
            <input value={campaign} onChange={(e) => setCampaign(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Monthly Bill (PKR)</label>
            <input
              type="number"
              value={monthlyBillPkr}
              onChange={(e) => setMonthlyBillPkr(e.target.value)}
              className={`${INPUT_CLS} font-mono`}
            />
          </div>
        </div>

        {requestedType === 'Complaint' ? (
          <div className="grid gap-3.5 rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLS}>Category *</label>
              <select
                value={complaintCategory}
                onChange={(e) => setComplaintCategory(e.target.value as TicketCategory)}
                className={INPUT_CLS}
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            {complaintCategory === 'Other' && (
              <div>
                <label className={LABEL_CLS}>Custom Label *</label>
                <input
                  required
                  value={customCategoryLabel}
                  onChange={(e) => setCustomCategoryLabel(e.target.value)}
                  placeholder="Specify category"
                  className={INPUT_CLS}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <label className={LABEL_CLS}>Roof / Site</label>
            <input value={roofType} onChange={(e) => setRoofType(e.target.value)} className={INPUT_CLS} />
          </div>
        )}

        <div>
          <label className={LABEL_CLS}>Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details..."
            className={INPUT_CLS}
          />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#F0F1F4] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959] hover:bg-[#F5F6F8]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Enquiry
          </button>
        </div>
      </form>
    </PopupModal>
  );
};
