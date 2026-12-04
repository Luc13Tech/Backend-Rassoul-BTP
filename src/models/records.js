import mongoose from 'mongoose';

const { Schema } = mongoose;

/* ─── Messages entrants (contact, devis, inscriptions) ──── */
const MessageSchema = new Schema(
  {
    reference: { type: String, unique: true, index: true },
    type: { type: String, enum: ['contact', 'devis', 'inscription'], required: true, index: true },
    status: {
      type: String,
      enum: ['nouveau', 'lu', 'traite', 'archive'],
      default: 'nouveau',
      index: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    subject: { type: String, default: '', trim: true },
    service: { type: String, default: '', trim: true },
    formation: { type: Schema.Types.ObjectId, ref: 'Formation' },
    formationTitle: { type: String, default: '' },
    level: { type: String, default: '' },
    schedule: { type: String, default: '' },
    paymentPlan: { type: String, default: '' },
    message: { type: String, default: '', trim: true },
    locale: { type: String, enum: ['fr', 'en'], default: 'fr' },
    notes: { type: String, default: '' },
    handledBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);
MessageSchema.index({ createdAt: -1 });

/* ─── Factures ──────────────────────────────────────────── */
const InvoiceLine = new Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const InvoiceSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    year: { type: Number, required: true, index: true },
    seq: { type: Number, required: true },
    status: { type: String, enum: ['emise', 'annulee'], default: 'emise', index: true },
    cancelReason: { type: String, default: '' },
    locale: { type: String, enum: ['fr', 'en'], default: 'fr' },
    client: {
      name: { type: String, required: true, trim: true },
      address: { type: String, default: '', trim: true },
      contact: { type: String, default: '', trim: true },
      ninea: { type: String, default: '', trim: true },
    },
    object: { type: String, default: '', trim: true },
    emissionDate: { type: Date, required: true },
    dueDate: { type: Date },
    lines: { type: [InvoiceLine], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true },
    tvaRate: { type: Number, required: true },
    tva: { type: Number, required: true },
    total: { type: Number, required: true },
    totalInWords: { type: String, default: '' },
    currency: { type: String, default: 'FCFA' },
    /** Copie figée des informations de l'entreprise au moment de l'émission */
    company: {
      name: String,
      slogan: String,
      logoUrl: String,
      rc: String,
      ninea: String,
      address: String,
      email: String,
      phone: String,
      paymentTerms: String,
      bankDetails: String,
      mobileMoney: String,
      paymentMethods: { type: [{ label: String, details: String, _id: false }], default: undefined },
      thanks: String,
      legalMentions: String,
      accentColor: String,
    },
  },
  { timestamps: true }
);
InvoiceSchema.index({ year: 1, seq: 1 }, { unique: true });
InvoiceSchema.index({ createdAt: -1 });

/* ─── Compteurs atomiques (numérotation) ────────────────── */
const CounterSchema = new Schema({ _id: String, seq: { type: Number, default: 0 } });

/* ─── Médiathèque ───────────────────────────────────────── */
const MediaAssetSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    resourceType: { type: String, enum: ['image', 'video'], default: 'image' },
    format: String,
    bytes: Number,
    width: Number,
    height: Number,
    duration: Number,
    originalName: String,
    folder: String,
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);
MediaAssetSchema.index({ createdAt: -1 });

/* ─── Journal d'activité (conservé 1 an) ────────────────── */
const ActivityLogSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'Admin' },
    adminEmail: String,
    action: { type: String, required: true },
    entity: String,
    entityId: String,
    label: String,
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 365 },
  },
  { versionKey: false }
);

export const Message = mongoose.model('Message', MessageSchema);
export const Invoice = mongoose.model('Invoice', InvoiceSchema);
export const Counter = mongoose.model('Counter', CounterSchema);
export const MediaAsset = mongoose.model('MediaAsset', MediaAssetSchema);
export const ActivityLog = mongoose.model('ActivityLog', ActivityLogSchema);

export async function nextSequence(key) {
  const doc = await Counter.findOneAndUpdate(
    { _id: key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}
