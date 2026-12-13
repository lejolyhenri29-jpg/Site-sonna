/**
 * Identité de l'app, définie à UN SEUL endroit : `brand.json`
 * (JSON pour pouvoir être lu aussi par app.config.ts au moment du build).
 *
 * « Saviz » est un nom de travail : avant la première publication, vérifier
 * sa disponibilité (App Store Connect, Google Play, TMview/EUIPO, nom de domaine).
 * Pour renommer l'app, il suffit de modifier brand.json.
 * Attention : `bundleId` ne peut plus changer après la 1re publication.
 */
import data from './brand.json';

export const BRAND = data.brand;

/** Produits RevenueCat (à créer à l'identique dans App Store Connect / Play Console). */
export const PRODUCTS = data.products;
