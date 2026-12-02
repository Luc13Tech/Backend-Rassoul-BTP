import { Router } from 'express';
import { cloudinary, cloudinaryReady } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { MediaAsset, Service, Formation, Realisation, Partner, Settings } from '../../models/index.js';
import { asyncHandler, AppError, notFound, paginate } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { mediaSignatureSchema, mediaRegisterSchema } from '../../validators/admin.js';
import { logActivity } from '../../utils/activity.js';

const router = Router();

const LIMITS = { image: 15 * 1024 * 1024, video: 150 * 1024 * 1024 };

function ensureCloudinary() {
  if (!cloudinaryReady) throw new AppError(503, 'Cloudinary n’est pas configuré (variables d’environnement).');
}

/**
 * Signature d'envoi direct navigateur → Cloudinary.
 * Les fichiers (vidéos lourdes comprises) ne transitent pas par le serveur Render.
 */
router.post(
  '/signature',
  validateBody(mediaSignatureSchema),
  asyncHandler(async (req, res) => {
    ensureCloudinary();
    const timestamp = Math.round(Date.now() / 1000);
    const folder = `${env.cloudinary.folder}/${req.body.folder}`;
    const params = { timestamp, folder };
    const signature = cloudinary.utils.api_sign_request(params, env.cloudinary.apiSecret);
    res.json({
      cloudName: env.cloudinary.cloudName,
      apiKey: env.cloudinary.apiKey,
      timestamp,
      folder,
      signature,
      resourceType: req.body.resourceType,
      uploadUrl: `https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/${req.body.resourceType}/upload`,
      maxBytes: LIMITS[req.body.resourceType],
    });
  })
);

/** Enregistre dans la médiathèque un fichier envoyé (vérifié auprès de Cloudinary) */
router.post(
  '/',
  validateBody(mediaRegisterSchema),
  asyncHandler(async (req, res) => {
    ensureCloudinary();
    const { publicId, resourceType, originalName } = req.body;
    if (!publicId.startsWith(`${env.cloudinary.folder}/`)) throw new AppError(400, 'Dossier non autorisé.');
    let info;
    try {
      info = await cloudinary.api.resource(publicId, { resource_type: resourceType });
    } catch {
      throw new AppError(400, 'Fichier introuvable sur Cloudinary.');
    }
    if (info.bytes > LIMITS[resourceType]) {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
      throw new AppError(413, 'Fichier trop volumineux.');
    }
    const asset = await MediaAsset.findOneAndUpdate(
      { publicId },
      {
        url: info.secure_url,
        publicId,
        resourceType,
        format: info.format,
        bytes: info.bytes,
        width: info.width,
        height: info.height,
        duration: info.duration,
        folder: info.folder || publicId.split('/').slice(0, -1).join('/'),
        originalName,
        uploadedBy: req.admin._id,
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    await logActivity(req, 'envoi', 'Média', asset, originalName || publicId);
    res.status(201).json({ item: asset });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate({ ...req.query, limit: req.query.limit || 48 });
    const filter = {};
    if (['image', 'video'].includes(req.query.type)) filter.resourceType = req.query.type;
    const [items, total] = await Promise.all([
      MediaAsset.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      MediaAsset.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  })
);

/** Liste les contenus qui utilisent encore ce média */
async function findUsage(url) {
  const or = (paths) => ({ $or: paths.map((p) => ({ [p]: url })) });
  const [services, formations, realisations, partners, settings] = await Promise.all([
    Service.find(or(['cover.url', 'gallery.url'])).select('title').lean(),
    Formation.find(or(['cover.url', 'gallery.url'])).select('title').lean(),
    Realisation.find(or(['cover.url', 'gallery.url'])).select('title').lean(),
    Partner.find(or(['logo.url'])).select('name').lean(),
    Settings.countDocuments(
      or([
        'company.logo.url', 'company.logoLight.url', 'company.favicon.url',
        'hero.videoPortrait.url', 'hero.videoLandscape.url', 'hero.poster.url',
        'about.images.url', 'seo.ogImage.url',
      ])
    ),
  ]);
  return [
    ...services.map((d) => `Service : ${d.title?.fr}`),
    ...formations.map((d) => `Formation : ${d.title?.fr}`),
    ...realisations.map((d) => `Réalisation : ${d.title?.fr}`),
    ...partners.map((d) => `Partenaire : ${d.name}`),
    ...(settings ? ['Paramètres du site'] : []),
  ];
}

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    ensureCloudinary();
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) throw notFound('Média');
    const usage = await findUsage(asset.url);
    if (usage.length && req.query.force !== 'true') {
      throw new AppError(409, 'Ce média est encore utilisé.', usage);
    }
    await cloudinary.uploader.destroy(asset.publicId, { resource_type: asset.resourceType, invalidate: true });
    await asset.deleteOne();
    await logActivity(req, 'suppression', 'Média', asset, asset.originalName || asset.publicId);
    res.json({ ok: true });
  })
);

export default router;
