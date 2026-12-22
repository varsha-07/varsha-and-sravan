import { NgIf, NgOptimizedImage } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, effect, ElementRef, HostListener, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { animate, group, query, style, transition, trigger } from '@angular/animations';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  standalone: true,
  imports: [RouterOutlet, NgIf, NgOptimizedImage],
  animations: [
    trigger('pageChange', [
      // ➡️ FORWARD FLIP EFFECT
      transition(':increment', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
          style({
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            overflow: 'hidden',
            'will-change': 'transform, opacity'
          })
        ], { optional: true }),
        query(':enter', [style({ opacity: 0, transform: 'translate3d(40px, 0, 0)' })], { optional: true }),
        group([
          query(':leave', [
            animate('1200ms cubic-bezier(0.16, 1, 0.3, 1)', style({
              transform: 'rotateY(-145deg) translate3d(0, 0, 0) scale(0.96)',
              opacity: 0,
              transformOrigin: 'left center'
            }))
          ], { optional: true }),
          query(':enter', [
            animate('1200ms 100ms cubic-bezier(0.16, 1, 0.3, 1)', style({
              opacity: 1,
              transform: 'translate3d(0, 0, 0)'
            }))
          ], { optional: true })
        ])
      ]),
      // ⬅️ BACKWARD FLIP EFFECT
      transition(':decrement', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
          style({
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            'will-change': 'transform, opacity'
          })
        ], { optional: true }),
        query(':enter', [
          style({
            opacity: 0,
            transform: 'rotateY(-145deg) translate3d(0, 0, 0)',
            transformOrigin: 'left center'
          })
        ], { optional: true }),
        group([
          query(':leave', [
            animate('1000ms cubic-bezier(0.16, 1, 0.3, 1)', style({
              opacity: 0,
              transform: 'translate3d(40px, 0, 0)'
            }))
          ], { optional: true }),
          query(':enter', [
            animate('1100ms cubic-bezier(0.16, 1, 0.3, 1)', style({
              opacity: 1,
              transform: 'rotateY(0deg) translate3d(0, 0, 0)'
            }))
          ], { optional: true })
        ])
      ])
    ])
  ]
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  protected readonly title = signal('varsha-and-sravan');
  @ViewChild('bgMusic') audioPlayer!: ElementRef<HTMLAudioElement>;
  @ViewChild('godsImage') godsImage!: ElementRef<HTMLImageElement>;
  isMusicOff = false;

  currentPageIndex = signal<number>(0);
  floralColors2 = ['#a2798f', '#cc9698', '#eddfe7'];
  floralColors = ['#d7a1a4', '#f7e3bb', '#a2798f', '#cc9698', '#b96f07'];
  private fireworkTimers: any[] = [];
  private isRunning = false;

  private fireworkPalettes = [
    ['#00A86B', '#85E3B3', '#F7F4EB', '#FFD700'], // Emerald Green, Mint, Warm Ivory, Metallic Gold
    ['#00E5FF', '#00FF66', '#FFFFFF'], // Electric Cyan, Mint & Diamond Sparks
    ['#00E5FF', '#009688', '#EAF9F7', '#FFD700'], // Electric Cyan, Deep Teal, Pearl White, Golden Flame
    ['#FFC72C', '#FF6F43', '#FFFFFF']  // Marigold Orange, Coral & Pearl
  ];

  totalPages = [0, 1, 2, 3, 4, 5, 6];
  private flowerShowerInterval: any = null;
  private flowerShowerInterval2: any = null;
  isAudioPlaying = false;

  constructor(private cdr: ChangeDetectorRef) {
    effect(() => {
      if (this.currentPageIndex() === 4) {
        this.stopFlowerShower2();
        this.startContinuousFlowerShower();
      } else if (this.currentPageIndex() === 6) {
        this.stopFlowerShower();
        this.startContinuousFlowerShower2();
      } else if (this.currentPageIndex() == 5) {
        this.stopFlowerShower();
        this.stopFlowerShower2();
        this.startFireworksDisplay();
      }
      if (this.currentPageIndex() !== 4 && this.currentPageIndex() !== 6) {
        this.stopFlowerShower();
        this.stopFlowerShower2();
      }
      if (this.currentPageIndex() !== 5) {
        this.stopFireworks();
      }
    });
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.tryPlayAudio();
  }

  @HostListener('document:click')
  @HostListener('document:touchstart')
  @HostListener('document:scroll')
  onUserInteraction() {
    if (!this.isMusicOff) {
      this.tryPlayAudio();
    }
  }

  private tryPlayAudio() {
    if (this.audioPlayer && this.audioPlayer.nativeElement) {
      const audio = this.audioPlayer.nativeElement;
      audio.volume = 0.4;
      audio.play()
        .then(() => {
          this.isAudioPlaying = true;
          this.cdr.detectChanges();
        })
        .catch(error => {
          this.cdr.detectChanges();
          console.log('Autoplay deferred.', error);
        });
    }
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange() {
    if (this.audioPlayer && this.audioPlayer.nativeElement) {
      const audio = this.audioPlayer.nativeElement;

      if (document.hidden) {
        if (this.isAudioPlaying) {
          audio.pause();
          this.isAudioPlaying = false;
          this.cdr.detectChanges();
        }
      } else {
        if (!this.isMusicOff) {
          audio.play()
            .then(() => {
              this.isAudioPlaying = true;
              this.cdr.detectChanges();
            })
            .catch(error => console.log('Auto-resume deferred:', error));
        }
      }
    }
  }

  private getDynamicOriginY(): number {
    if (!this.godsImage || !this.godsImage.nativeElement) {
      return 0.42;
    }
    const rect = this.godsImage.nativeElement.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const baseBottom = rect.bottom;
    const additionalTwentyPercentOffset = windowHeight * 0.08;
    const targetYPixels = baseBottom - additionalTwentyPercentOffset;
    const fractionalY = targetYPixels / windowHeight;

    return Math.max(0, Math.min(fractionalY, 0.9));
  }


  private startContinuousFlowerShower(): void {
    this.stopFlowerShower();


    this.flowerShowerInterval = setInterval(() => {

      confetti({
        particleCount: 5,
        angle: 85,
        spread: 95,
        startVelocity: 12,
        origin: {
          x: 0.5,
          y: -0.10
        },
        colors: this.floralColors,
        ticks: 500,
        gravity: 0.45,
        scalar: 0.6,
        drift: -0.25,
        shapes: ['circle', 'circle']
      });

      confetti({
        particleCount: 5,
        angle: 105,
        spread: 95,
        startVelocity: 12,
        origin: {
          x: 0.5,
          y: -0.10
        },
        colors: this.floralColors,
        ticks: 500,
        gravity: 0.45,
        scalar: 0.6,
        drift: 0.3,
        shapes: ['circle', 'circle']
      });
    }, 90);
  }

  private startContinuousFlowerShower2(): void {
    this.stopFlowerShower2();

    this.flowerShowerInterval2 = setInterval(() => {
      const responsiveY = this.getDynamicOriginY();
      confetti({
        particleCount: 5,
        angle: 260,
        spread: 95,
        startVelocity: 5,
        origin: {
          x: 0.5,
          y: responsiveY
        },
        colors: this.floralColors2,
        ticks: 250,
        gravity: 0.45,
        scalar: 0.6,
        drift: -0.25,
        shapes: ['circle', 'circle']
      });

      confetti({
        particleCount: 5,
        angle: 280,
        spread: 95,
        startVelocity: 5,
        origin: {
          x: 0.5,
          y: responsiveY
        },
        colors: this.floralColors2,
        ticks: 240,
        gravity: 0.45,
        scalar: 0.6,
        drift: 0.3,
        shapes: ['circle', 'circle']
      });
    }, 180);
  }

  private stopFlowerShower(): void {
    if (this.flowerShowerInterval) {
      clearInterval(this.flowerShowerInterval);
      this.flowerShowerInterval = null;
    }
    confetti.reset();
  }

  private stopFlowerShower2(): void {
    if (this.flowerShowerInterval2) {
      clearInterval(this.flowerShowerInterval2);
      this.flowerShowerInterval2 = null;
    }
    confetti.reset();
  }

  ngOnDestroy(): void {
    this.stopFlowerShower();
    this.stopFlowerShower2();
    this.stopFireworks();
  }

  @HostListener('click', ['$event'])
  handleScreenClick(event: MouseEvent) {
    const screenWidth = window.innerWidth;
    const clickX = event.clientX;
    if (clickX > screenWidth / 2) {
      if (this.currentPageIndex() < this.totalPages.length - 1) {
        this.currentPageIndex.update(idx => idx + 1);
      }
    } else {
      if (this.currentPageIndex() > 0) {
        this.currentPageIndex.update(idx => idx - 1);
      }
    }
  }

  startFireworksDisplay() {
    this.isRunning = true;
    this.loopRandomFirework();
  }

  /**
   * Generates a fully randomized sequence loop so fireworks burst 
   * unevenly—mimicking a live, natural celebration sky.
   */
  private loopRandomFirework() {
    if (!this.isRunning) return;

    const randomX = Math.random() * (0.85 - 0.15) + 0.15;

    const randomApexY = Math.random() * (0.55 - 0.25) + 0.25;

    this.launchProfessionalFirework(randomX, randomApexY);
    const nextInterval = Math.random() * (3500 - 1500) + 1500;
    const timer = setTimeout(() => this.loopRandomFirework(), nextInterval);
    this.fireworkTimers.push(timer);
  }

  private launchProfessionalFirework(x: number, apexY: number) {
    const chosenColors = this.fireworkPalettes[Math.floor(Math.random() * this.fireworkPalettes.length)];

    // Step A: Calculate the required upward thrust velocity based on target altitude height
    // Lower fractional Y means a higher altitude on screen, requiring more speed
    const launchVelocity = Math.sqrt((1.0 - apexY) * 2200);

    // --- PHASE 1: THE ACCELERATING ROCKET TRAIL ---
    confetti({
      particleCount: 15,
      angle: 90,                     // Shoot dead straight up
      spread: 15,                    // Ultra-tight stream representing the rocket tail sparks
      startVelocity: launchVelocity,
      origin: { x: x, y: 1.0 },      // Commences from the exact bottom edge of the screen
      colors: ['#FFE294', '#FFEAA7'], // Incandescent fiery trail sparks
      gravity: 1.3,                  // Pulls them down quickly to create a trailing line effect
      ticks: 45,                     // Fades away right as it approaches the apex point
      scalar: 0.55
    });

    // --- PHASE 2: THE MAIN SHATTERING BLOOM EXPLOSION ---
    // Delay the burst until the rocket trail completes its climb to the apex height
    const flightTimeMs = (launchVelocity / 1.3) * 12;

    const burstTimer = setTimeout(() => {
      // 1. Core Sphere Burst (Fast, high-density outwards expanding ring)
      confetti({
        particleCount: 65,
        shapes: ['star', 'circle', 'square'],
        angle: 90,
        spread: 360,                 // Perfect 360° circular firework blossom
        startVelocity: 30,           // Explodes violently outwards from the center node
        origin: { x: x, y: apexY },  // detorates exactly at the calculated apex height coordinate
        colors: chosenColors,
        gravity: 0.55,               // Slower gravity to let the sparks drift gracefully
        ticks: 140,                  // How long the sparks shimmer before cooling out
        scalar: 0.45,                // Standard crisp spark sizes
        drift: Math.random() * 0.4 - 0.2 // Organic slight breeze horizontal sway
      });

      // 2. Outer "Glitter" Ring (Secondary slower, smaller spark layer for realism)
      confetti({
        particleCount: 30,
        shapes: ['star', 'circle', 'square'],
        angle: 90,
        spread: 360,
        startVelocity: 16,           // Slower out-rolling threshold
        origin: { x: x, y: apexY },
        colors: chosenColors,
        gravity: 0.4,                // Even lighter weight floatation
        ticks: 200,                  // Outlives the main blast, hanging in the air like real charcoal embers
        scalar: 0.45                 // Tiny crackling glitter dots
      });
    }, flightTimeMs);

    this.fireworkTimers.push(burstTimer);
  }

  stopFireworks() {
    this.isRunning = false;
    this.fireworkTimers.forEach(timer => clearTimeout(timer));
    this.fireworkTimers = [];
  }
}
