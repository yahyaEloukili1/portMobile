# Port Badge PWA - Application Mobile de Vérification

Application mobile PWA pour scanner et vérifier les badges d'accès du Port de Laâyoune.

## Installation

```bash
cd port-badge-pwa
npm install --legacy-peer-deps
ng serve
```

## Configuration

Modifier l'URL du backend dans `verification.component.ts` :

```typescript
const API_URL = 'http://localhost:8080/api/verification/scan';
// En production :
// const API_URL = 'https://votre-serveur.com/api/verification/scan';
```

## Installer sur téléphone

1. Déployer sur serveur HTTPS
2. Ouvrir Chrome sur téléphone
3. Naviguer vers l'URL
4. Chrome propose "Ajouter à l'écran d'accueil"
5. L'app s'installe comme une vraie application

## Fonctionnement

1. Ouvrir l'app → Interface principale
2. Cliquer "Scanner un badge"
3. Pointer la caméra vers le QR code
4. Résultat automatique ✅ ou ❌
5. "Scanner un autre badge" → retour accueil
