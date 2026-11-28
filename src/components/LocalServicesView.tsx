import { FormEvent, useState } from 'react';
import { Building2, MapPin, Phone, Plus, Trash2, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n';
import {
  AgeGroup,
  Language,
  LocalHealthcareService,
  ServiceType,
} from '../types';

interface LocalServicesViewProps {
  language: Language;
  services: LocalHealthcareService[];
  onAddService: (data: Omit<LocalHealthcareService, 'id'>) => void;
  onDeleteService: (id: string) => void;
}

const SERVICE_TYPES: ServiceType[] = [
  'hospital',
  'clinic',
  'pharmacy',
  'lab',
  'ambulance',
];

export function LocalServicesView({
  language,
  services,
  onAddService,
  onDeleteService,
}: LocalServicesViewProps) {
  const t = TRANSLATIONS[language];
  const [filter, setFilter] = useState<ServiceType | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<ServiceType>('clinic');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [supportsGroup, setSupportsGroup] = useState<'all' | AgeGroup>('all');

  const filtered = services.filter((item) =>
    filter === 'all' ? true : item.type === filter
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedPhone) return;

    onAddService({
      name: trimmedName,
      type,
      phone: trimmedPhone,
      address: address.trim() || '-',
      hours: hours.trim() || '9:00 AM – 9:00 PM',
      supportsGroup,
      isCustom: true,
    });
    setName('');
    setPhone('');
    setAddress('');
    setHours('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.services.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t.services.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>{t.services.addServiceBtn}</span>
        </button>
      </div>

      {/* Add Custom Local Service Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {t.services.addServiceBtn}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label={t.actions.close}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.services.fieldName}
              </label>
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.services.fieldNamePlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.services.fieldPhone}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98490 00000"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base tabular-nums text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.services.fieldType}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ServiceType)}
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-sm text-slate-900"
              >
                {SERVICE_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {t.serviceTypes[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.services.fieldSupports}
              </label>
              <select
                value={supportsGroup}
                onChange={(e) =>
                  setSupportsGroup(e.target.value as 'all' | AgeGroup)
                }
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-sm text-slate-900"
              >
                <option value="all">{t.services.supportsAll}</option>
                <option value="child">{t.ageGroupsShort.child}</option>
                <option value="adult">{t.ageGroupsShort.adult}</option>
                <option value="elderly">{t.ageGroupsShort.elderly}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-slate-700">
                {t.services.fieldHours}
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder={t.services.fieldHoursPlaceholder}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              {t.services.fieldAddress}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 focus:outline-none text-base text-slate-900"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer"
            >
              {t.actions.save}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            filter === 'all'
              ? 'bg-emerald-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {t.services.filterAll}
        </button>
        {SERVICE_TYPES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              filter === st
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.serviceTypes[st]}
          </button>
        ))}
      </div>

      {/* Services List */}
      {filtered.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-500">{t.services.emptyServices}</p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      {t.serviceTypes[item.type]}
                      <span aria-hidden="true"> · </span>
                      <span>
                        {item.supportsGroup === 'all'
                          ? t.services.supportsAll
                          : t.ageGroupsShort[item.supportsGroup]}
                      </span>
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                      {item.name}
                    </h2>
                  </div>

                  {item.isCustom &&
                    (confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteService(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.actions.delete}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={t.actions.delete}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>

                <div className="text-xs sm:text-sm text-slate-600 space-y-1">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{item.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{item.hours}</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {item.phone}
                </span>

                <a
                  href={`tel:${item.phone.replace(/\s+/g, '')}`}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t.services.callLabel}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
