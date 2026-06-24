import { Component, OnDestroy, ViewChild, ElementRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

// ⚠️ Changez cette URL par l'URL ngrok du backend (port 8080)
// const API_URL = 'https://shrimp-preseason-unchain.ngrok-free.dev/api/verification/scan';
const API_URL = 'https://precook-startle-majority.ngrok-free.dev/api/verification/scan';

interface VerificationResponse {
  valid: boolean;
  message: string;
  nomComplet?: string;
  cin?: string;
  fonction?: string;
  zoneAutorisee?: string;
}

type Screen = 'home' | 'scanner' | 'result';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="pwa-container">

      <!-- HOME -->
      @if (screen === 'home') {
        <div class="screen home-screen">
          <div class="home-header">
            <div class="anchor-icon">⚓</div>
            <h1 class="port-title">PORT DE LAÂYOUNE</h1>
            <p class="port-subtitle">Contrôle d'accès</p>
            <div class="teal-line"></div>
          </div>
          <div class="home-center">
            <div class="qr-frame">
              <div class="qr-corner tl"></div>
              <div class="qr-corner tr"></div>
              <div class="qr-corner bl"></div>
              <div class="qr-corner br"></div>
              <span style="font-size:3rem">🪪</span>
            </div>
            <p class="home-instruction">Scannez le QR code du badge<br>pour vérifier l'accès</p>
          </div>
          <div class="home-bottom">
            <button class="scan-btn" (click)="goToScanner()">
              <span>📷</span>
              <span class="scan-btn-text">Scanner un badge</span>
            </button>
          </div>
        </div>
      }

      <!-- SCANNER -->
      @if (screen === 'scanner') {
        <div class="screen scanner-screen">
          <div class="scanner-topbar">
            <button class="back-btn" (click)="goHome()">✕ Annuler</button>
            <span class="scanner-title">Scanner le badge</span>
          </div>
          <div class="camera-container">
            <video #videoEl autoplay playsinline muted
                   style="width:100%;height:100%;object-fit:cover;display:block"></video>
            <div class="camera-overlay">
              <div class="viewfinder">
                <div class="vf-corner vf-tl"></div>
                <div class="vf-corner vf-tr"></div>
                <div class="vf-corner vf-bl"></div>
                <div class="vf-corner vf-br"></div>
                <div class="scan-line" [style.top.px]="scanLinePos"></div>
              </div>
            </div>
            <div class="camera-instruction">
              <span>Pointez vers le QR code du badge</span>
            </div>
          </div>
        </div>
      }

      <!-- RESULT -->
      @if (screen === 'result') {
        <div class="screen result-screen"
             [class.result-success]="result?.valid"
             [class.result-fail]="!result?.valid">
          <div class="result-header">
            <span style="color:white;font-size:1.2rem">⚓</span>
            <span class="result-header-title">PORT DE LAÂYOUNE</span>
          </div>
          <div class="result-body">
            <div class="result-icon" [class.icon-success]="result?.valid" [class.icon-fail]="!result?.valid">
              {{ result?.valid ? '✓' : '✗' }}
            </div>
            <h2 class="result-status" [class.text-success]="result?.valid" [class.text-fail]="!result?.valid">
              {{ result?.valid ? 'ACCÈS AUTORISÉ' : 'ACCÈS REFUSÉ' }}
            </h2>
            @if (result?.valid) {
              <div class="info-card">
                <div class="info-row">
                  <span class="info-label">Nom complet</span>
                  <span class="info-value">{{ result?.nomComplet }}</span>
                </div>
                <div class="info-divider"></div>
                <div class="info-row">
                  <span class="info-label">CIN</span>
                  <span class="info-value font-mono">{{ result?.cin }}</span>
                </div>
                <div class="info-divider"></div>
                <div class="info-row">
                  <span class="info-label">Fonction</span>
                  <span class="info-value">{{ result?.fonction }}</span>
                </div>
              </div>
            } @else {
              <div class="fail-message"><p>{{ result?.message }}</p></div>
            }
          </div>
          <div class="result-bottom">
            <button class="newscan-btn" (click)="goHome()">
              📷 Scanner un autre badge
            </button>
          </div>
        </div>
      }

      @if (verifying) {
        <div class="loading-overlay">
          <div class="loading-spinner"></div>
          <p class="loading-text">Vérification...</p>
        </div>
      }

    </div>
  `,
  styles: [`
    .pwa-container{width:100vw;height:100vh;height:100dvh;overflow:hidden;position:relative;background:#0d2552;}
    .screen{width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;}
    .home-screen{background:linear-gradient(180deg,#0d2552 0%,#1a3a6b 100%);}
    .home-header{padding:60px 32px 24px;text-align:center;}
    .anchor-icon{font-size:3rem;margin-bottom:12px;display:block;}
    .port-title{color:white;font-size:1.6rem;font-weight:800;margin:0 0 6px;letter-spacing:1px;}
    .port-subtitle{color:#00c4b4;font-size:0.9rem;margin:0 0 16px;font-weight:500;letter-spacing:2px;text-transform:uppercase;}
    .teal-line{width:60px;height:3px;background:linear-gradient(90deg,#00a091,#00c4b4);border-radius:2px;margin:0 auto;}
    .home-center{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;}
    .qr-frame{width:160px;height:160px;position:relative;display:flex;align-items:center;justify-content:center;margin-bottom:28px;}
    .qr-corner{position:absolute;width:28px;height:28px;}
    .qr-corner.tl{top:0;left:0;border-top:4px solid #00c4b4;border-left:4px solid #00c4b4;border-radius:4px 0 0 0;}
    .qr-corner.tr{top:0;right:0;border-top:4px solid #00c4b4;border-right:4px solid #00c4b4;border-radius:0 4px 0 0;}
    .qr-corner.bl{bottom:0;left:0;border-bottom:4px solid #00c4b4;border-left:4px solid #00c4b4;border-radius:0 0 0 4px;}
    .qr-corner.br{bottom:0;right:0;border-bottom:4px solid #00c4b4;border-right:4px solid #00c4b4;border-radius:0 0 4px 0;}
    .home-instruction{color:rgba(255,255,255,0.7);text-align:center;font-size:1rem;line-height:1.6;margin:0;}
    .home-bottom{padding:24px 32px 48px;}
    .scan-btn{width:100%;background:linear-gradient(135deg,#00a091,#00c4b4);border:none;border-radius:18px;padding:20px;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;box-shadow:0 8px 32px rgba(0,160,145,0.4);font-size:1.5rem;}
    .scan-btn-text{color:white;font-size:1.1rem;font-weight:700;}
    .scanner-screen{background:#000;}
    .scanner-topbar{position:absolute;top:0;left:0;right:0;z-index:10;display:flex;align-items:center;justify-content:space-between;padding:52px 20px 16px;background:linear-gradient(to bottom,rgba(0,0,0,0.8),transparent);}
    .back-btn{background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);border-radius:20px;color:white;padding:8px 16px;font-size:0.875rem;cursor:pointer;}
    .scanner-title{color:white;font-size:0.9rem;font-weight:600;}
    .camera-container{position:relative;width:100%;height:100%;}
    .camera-overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.5);}
    .viewfinder{width:220px;height:220px;position:relative;background:transparent;box-shadow:0 0 0 9999px rgba(0,0,0,0.5);border-radius:12px;overflow:hidden;}
    .vf-corner{position:absolute;width:28px;height:28px;}
    .vf-tl{top:-1px;left:-1px;border-top:4px solid white;border-left:4px solid white;border-radius:4px 0 0 0;}
    .vf-tr{top:-1px;right:-1px;border-top:4px solid white;border-right:4px solid white;border-radius:0 4px 0 0;}
    .vf-bl{bottom:-1px;left:-1px;border-bottom:4px solid white;border-left:4px solid white;border-radius:0 0 0 4px;}
    .vf-br{bottom:-1px;right:-1px;border-bottom:4px solid white;border-right:4px solid white;border-radius:0 0 4px 0;}
    .scan-line{position:absolute;left:8px;right:8px;height:2px;background:linear-gradient(90deg,transparent,#00c4b4,transparent);transition:top 0.05s linear;}
    .camera-instruction{position:absolute;bottom:80px;left:0;right:0;text-align:center;}
    .camera-instruction span{background:rgba(0,0,0,0.6);color:white;padding:8px 20px;border-radius:20px;font-size:0.875rem;}
    .result-screen{background:#f0f4f8;}
    .result-success{background:#f0fdf4;}
    .result-fail{background:#fff1f2;}
    .result-header{background:#0d2552;padding:52px 24px 16px;display:flex;align-items:center;gap:10px;}
    .result-header-title{color:white;font-size:0.9rem;font-weight:700;letter-spacing:1px;}
    .result-body{flex:1;display:flex;flex-direction:column;align-items:center;padding:32px 24px 16px;overflow-y:auto;}
    .result-icon{width:80px;height:80px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2.5rem;font-weight:900;color:white;margin-bottom:20px;}
    .icon-success{background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 8px 24px rgba(16,185,129,0.4);}
    .icon-fail{background:linear-gradient(135deg,#ef4444,#dc2626);box-shadow:0 8px 24px rgba(239,68,68,0.4);}
    .result-status{font-size:1.4rem;font-weight:800;margin:0 0 24px;letter-spacing:1px;}
    .text-success{color:#065f46;}
    .text-fail{color:#991b1b;}
    .info-card{width:100%;background:white;border-radius:16px;padding:8px 20px;box-shadow:0 4px 16px rgba(0,0,0,0.08);}
    .info-row{display:flex;justify-content:space-between;align-items:center;padding:14px 0;}
    .info-label{color:#94a3b8;font-size:0.8rem;text-transform:uppercase;letter-spacing:0.5px;font-weight:500;}
    .info-value{color:#0d2552;font-size:0.95rem;font-weight:700;text-align:right;max-width:60%;}
    .font-mono{font-family:monospace;}
    .info-divider{height:1px;background:#f1f5f9;}
    .fail-message{background:white;border-radius:16px;padding:20px;width:100%;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,0.08);}
    .fail-message p{color:#991b1b;font-size:0.95rem;font-weight:600;margin:0;}
    .result-bottom{padding:16px 24px 48px;}
    .newscan-btn{width:100%;background:#0d2552;border:none;border-radius:18px;padding:18px;color:white;font-size:1rem;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;}
    .loading-overlay{position:fixed;inset:0;background:rgba(13,37,82,0.85);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:999;}
    .loading-spinner{width:48px;height:48px;border:4px solid rgba(255,255,255,0.2);border-top-color:#00c4b4;border-radius:50%;animation:spin 0.8s linear infinite;}
    .loading-text{color:white;margin-top:16px;font-size:1rem;font-weight:500;}
    @keyframes spin{to{transform:rotate(360deg);}}
  `]
})
export class VerificationComponent implements OnDestroy {
  @ViewChild('videoEl') videoEl!: ElementRef<HTMLVideoElement>;

  screen: Screen = 'home';
  result?: VerificationResponse;
  verifying = false;
  scanLinePos = 0;

  private stream?: MediaStream;
  private scanLineInterval?: any;
  private scanTimeout?: any;
  private alreadyScanned = false;

  constructor(private http: HttpClient, private zone: NgZone) {}

  ngOnDestroy() { this.stopCamera(); }

  goHome() {
    this.stopCamera();
    this.result = undefined;
    this.alreadyScanned = false;
    this.screen = 'home';
  }

  async goToScanner() {
    this.screen = 'scanner';
    this.alreadyScanned = false;
    await this.startCamera();
  }

  private async startCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setTimeout(async () => {
        if (!this.videoEl?.nativeElement) return;
        const video = this.videoEl.nativeElement;
        video.srcObject = this.stream!;
        await video.play();
        let dir = 1;
        this.scanLineInterval = setInterval(() => {
          this.scanLinePos += dir * 2;
          if (this.scanLinePos >= 200) dir = -1;
          if (this.scanLinePos <= 0) dir = 1;
        }, 16);
        this.startDecoding(video);
      }, 300);
    } catch (err: any) {
      alert('Caméra indisponible: ' + err.message);
      this.goHome();
    }
  }

  private startDecoding(video: HTMLVideoElement) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    const scan = () => {
      if (this.screen !== 'scanner' || this.alreadyScanned) return;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        import('jsqr').then(({ default: jsQR }) => {
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth'
          });
          if (code?.data) {
            this.alreadyScanned = true;
            this.zone.run(() => this.onQrDetected(code.data));
            return;
          }
          this.scanTimeout = setTimeout(scan, 200);
        }).catch(() => { this.scanTimeout = setTimeout(scan, 200); });
      } else {
        this.scanTimeout = setTimeout(scan, 200);
      }
    };
    scan();
  }

  private stopCamera() {
    if (this.scanLineInterval) clearInterval(this.scanLineInterval);
    if (this.scanTimeout) clearTimeout(this.scanTimeout);
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = undefined;
  }

  private onQrDetected(token: string) {
    this.stopCamera();
    if (navigator.vibrate) navigator.vibrate(100);
    this.verifying = true;
    this.screen = 'result';
    this.http.post<VerificationResponse>(API_URL, { qrToken: token }).subscribe({
      next: res => {
        this.result = res;
        this.verifying = false;
        if (navigator.vibrate) navigator.vibrate(res.valid ? [100, 50, 100] : [300]);
      },
      error: () => {
        this.result = { valid: false, message: 'Erreur de connexion au serveur' };
        this.verifying = false;
      }
    });
  }
}
