// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Mobile Navigation Menu Toggle
  // ==========================================
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('mobile-active');
    // Change menu icon from bars to X
    const icon = navToggle.querySelector('i');
    if (navMenu.classList.contains('mobile-active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Close menu when links are clicked in mobile view
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('mobile-active');
      navToggle.querySelector('i').className = 'fa-solid fa-bars';
    });
  });


  // ==========================================
  // 2. Aagman Countdown Clock
  // ==========================================
  // Set date for Ganeshotsav Aagman: Sept 7, 2026 at 11:00:00 AM
  const targetDate = new Date('September 7, 2026 11:00:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const timeDiff = targetDate - now;

    if (timeDiff <= 0) {
      document.getElementById('days').textContent = '00';
      document.getElementById('hours').textContent = '00';
      document.getElementById('minutes').textContent = '00';
      document.getElementById('seconds').textContent = '00';
      return;
    }

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
  }

  // Update countdown immediately, then run every second
  updateCountdown();
  setInterval(updateCountdown, 1000);


  // ==========================================
  // 3. Audio Engine - Custom Web Audio Synthesizer
  // ==========================================
  let audioCtx = null;
  let bhajanTimerId = null;
  let isChantPlaying = false;
  let chantTempo = 320; // Time in ms between notes

  // Ganesha Aarti Melody notes (frequecies) - Devotional Pentatonic vibe
  // Notes: G4, A4, B4, D5, E5, G5
  const SCALE = {
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 
    'D5': 587.33, 'E5': 659.25, 'F#5': 739.99, 'G5': 783.99, 'A5': 880.00
  };

  // Simple transcription of "Sukh Karta Dukh Harta" opening line
  const AARTI_MELODY = [
    {note: 'G4', dur: 1}, {note: 'G4', dur: 1}, {note: 'G4', dur: 1}, {note: 'A4', dur: 1}, 
    {note: 'B4', dur: 2}, {note: 'B4', dur: 1}, {note: 'A4', dur: 1}, {note: 'G4', dur: 1}, 
    {note: 'A4', dur: 2}, {note: 'G4', dur: 2}, {note: 'D5', dur: 2}, {note: 'D5', dur: 2},
    {note: 'D5', dur: 1}, {note: 'E5', dur: 1}, {note: 'D5', dur: 1}, {note: 'C5', dur: 1}, 
    {note: 'B4', dur: 2}, {note: 'A4', dur: 2}, {note: 'G4', dur: 4}
  ];

  let melodyIndex = 0;

  function initAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // Synthesizes a realistic ringing bell chime
  function playBell() {
    initAudioContext();
    const time = audioCtx.currentTime;
    
    // Create oscillator nodes for bell harmonics
    const osc1 = audioCtx.createOscillator(); // Fundamental
    const osc2 = audioCtx.createOscillator(); // 1.2x (hum tone)
    const osc3 = audioCtx.createOscillator(); // 1.5x (minor third)
    const osc4 = audioCtx.createOscillator(); // 2.0x (octave nominal)
    const gainNode = audioCtx.createGain();

    const base = 698.46; // F5 note for bright resonance
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(base, time);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(base * 1.2, time);
    
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(base * 1.5, time);
    
    osc4.type = 'sine';
    osc4.frequency.setValueAtTime(base * 2.0, time);

    // Envelope: sharp attack, long exponential decay
    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(0.3, time + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);

    // Connect graph
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    osc3.connect(gainNode);
    osc4.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Start & Stop
    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc4.start(time);

    osc1.stop(time + 2.0);
    osc2.stop(time + 2.0);
    osc3.stop(time + 2.0);
    osc4.stop(time + 2.0);
  }

  // Synthesizes a single note of Ganesha Aarti
  function playSynthNote(frequency, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    // Warm triangular/sine blend for flute-like sound
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    
    const time = audioCtx.currentTime;
    
    // Soft attack, decay
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.12, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (duration * 0.9));
    
    // Filter node to warm up the triangle wave
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, time);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(time);
    osc.stop(time + duration);
  }

  // Sequencer loop playing the Aarti chant melody
  function runSequencer() {
    if (!isChantPlaying) return;
    
    const item = AARTI_MELODY[melodyIndex];
    const freq = SCALE[item.note];
    const noteDuration = (item.dur * chantTempo) / 1000;
    
    playSynthNote(freq, noteDuration);
    
    // Periodically play a subtle bell/cymbal beat on beat 0
    if (melodyIndex % 4 === 0) {
      // Small synthesized beat
      setTimeout(() => {
        playBell();
      }, 50);
    }
    
    // Increment index
    melodyIndex = (melodyIndex + 1) % AARTI_MELODY.length;
    
    // Schedule next note
    bhajanTimerId = setTimeout(runSequencer, item.dur * chantTempo);
  }


  // ==========================================
  // 4. Virtual Aarti Zone Interaction
  // ==========================================
  const templeBell = document.getElementById('templeBell');
  const aartiPlate = document.getElementById('aartiPlate');
  const aartiFrame = document.getElementById('aartiFrame');
  const btnBellTrigger = document.getElementById('btnBellTrigger');
  const btnPlaySound = document.getElementById('btnPlaySound');
  const aartiInstruction = document.getElementById('aartiInstruction');

  // Trigger bell ring animation and sound
  function triggerBell() {
    templeBell.classList.remove('bell-swinging');
    void templeBell.offsetWidth; // Trigger reflow to restart animation
    templeBell.classList.add('bell-swinging');
    playBell();
  }

  templeBell.addEventListener('click', triggerBell);
  btnBellTrigger.addEventListener('click', triggerBell);

  // Play/Stop Aarti Chant background synth
  btnPlaySound.addEventListener('click', () => {
    initAudioContext();
    
    if (isChantPlaying) {
      // Pause
      isChantPlaying = false;
      clearTimeout(bhajanTimerId);
      btnPlaySound.innerHTML = '<i class="fa-solid fa-play"></i> Play Aarti Chant';
      btnPlaySound.classList.remove('active');
    } else {
      // Play
      isChantPlaying = true;
      melodyIndex = 0;
      btnPlaySound.innerHTML = '<i class="fa-solid fa-stop"></i> Stop Aarti Chant';
      btnPlaySound.classList.add('active');
      runSequencer();
    }
  });

  // Aarti Plate Draggability
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let plateX = 0;
  let plateY = 0;
  
  // Boundary calculations
  const maxMove = 90; // maximum range of movement from center
  let checkAartiCycle = 0;

  function handleStart(e) {
    isDragging = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    startX = clientX - plateX;
    startY = clientY - plateY;
    aartiFrame.classList.add('aarti-active');
    aartiInstruction.textContent = "Waving the Aarti Thali... Jai Dev Jai Dev!";
    initAudioContext();
  }

  function handleMove(e) {
    if (!isDragging) return;
    e.preventDefault();
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    let targetX = clientX - startX;
    let targetY = clientY - startY;
    
    // Constrain distance from center (circle boundary check)
    const distance = Math.sqrt(targetX * targetX + targetY * targetY);
    if (distance > maxMove) {
      const angle = Math.atan2(targetY, targetX);
      targetX = Math.cos(angle) * maxMove;
      targetY = Math.sin(angle) * maxMove;
    }
    
    plateX = targetX;
    plateY = targetY;
    
    aartiPlate.style.transform = `translate3d(${plateX}px, ${plateY}px, 0)`;

    // Ring bell occasionally while waving the plate
    checkAartiCycle++;
    if (checkAartiCycle % 45 === 0) {
      playBell();
      // Swing bell slightly
      templeBell.classList.remove('bell-swinging');
      void templeBell.offsetWidth;
      templeBell.classList.add('bell-swinging');
    }
  }

  function handleEnd() {
    isDragging = false;
    // Return plate to center smoothly
    aartiPlate.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
    plateX = 0;
    plateY = 0;
    aartiPlate.style.transform = `translate3d(0, 0, 0)`;
    
    setTimeout(() => {
      aartiPlate.style.transition = 'transform 0.1s ease';
    }, 400);

    aartiFrame.classList.remove('aarti-active');
    aartiInstruction.textContent = "Click bell to ring, drag the plate below to wave Aarti!";
  }

  // Mouse Listeners
  aartiPlate.addEventListener('mousedown', handleStart);
  window.addEventListener('mousemove', handleMove);
  window.addEventListener('mouseup', handleEnd);

  // Touch Listeners (Mobile compatibility)
  aartiPlate.addEventListener('touchstart', handleStart, {passive: false});
  window.addEventListener('touchmove', handleMove, {passive: false});
  window.addEventListener('touchend', handleEnd);


  // ==========================================
  // 5. Booking Local State & Ticket Generation
  // ==========================================
  const bookingForm = document.getElementById('bookingForm');
  const bookingDateSelect = document.getElementById('bookingDate');
  const ticketModal = document.getElementById('ticketModal');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnPrintTicket = document.getElementById('btnPrintTicket');

  // Slots availability setup. Seed data in localStorage if not present.
  const DEFAULT_SLOTS = {
    'slot1': 12, // 12 / 15 available
    'slot2': 5,  // 5 / 15 available
    'slot3': 8,
    'slot4': 2
  };

  // Unique key for booking tracker
  function getStorageKey(dateString) {
    return `bookings_${dateString.replace(/[^a-zA-Z0-9]/g, '_')}`;
  }

  // Update visual counts
  function updateSlotsDisplay() {
    const selectedDate = bookingDateSelect.value;
    if (!selectedDate) {
      // Default placeholder display
      document.getElementById('countSlot1').textContent = `${DEFAULT_SLOTS.slot1}/15 Available`;
      document.getElementById('countSlot2').textContent = `${DEFAULT_SLOTS.slot2}/15 Available`;
      document.getElementById('countSlot3').textContent = `${DEFAULT_SLOTS.slot3}/15 Available`;
      document.getElementById('countSlot4').textContent = `${DEFAULT_SLOTS.slot4}/15 Available`;
      
      // Reset radio buttons availability
      document.getElementById('slot1').disabled = false;
      document.getElementById('slot2').disabled = false;
      document.getElementById('slot3').disabled = false;
      document.getElementById('slot4').disabled = false;
      return;
    }

    const storageKey = getStorageKey(selectedDate);
    let bookedData = localStorage.getItem(storageKey);
    
    if (!bookedData) {
      // Seed default slots for this date
      bookedData = JSON.stringify({ ...DEFAULT_SLOTS });
      localStorage.setItem(storageKey, bookedData);
    }

    const currentSlots = JSON.parse(bookedData);
    
    // Update labels
    updateSlotElement('slot1', 'countSlot1', currentSlots.slot1);
    updateSlotElement('slot2', 'countSlot2', currentSlots.slot2);
    updateSlotElement('slot3', 'countSlot3', currentSlots.slot3);
    updateSlotElement('slot4', 'countSlot4', currentSlots.slot4);
  }

  function updateSlotElement(slotId, countElementId, availableCount) {
    const textElement = document.getElementById(countElementId);
    const radioElement = document.getElementById(slotId);
    
    if (availableCount <= 0) {
      textElement.textContent = `FULL (0/15 Available)`;
      textElement.style.color = '#A08D8E'; // dimmed
      radioElement.disabled = true;
      if (radioElement.checked) {
        radioElement.checked = false;
      }
    } else {
      textElement.textContent = `${availableCount}/15 Available`;
      textElement.style.color = availableCount <= 3 ? '#FF5A09' : '#FFF176'; // warning orange if <= 3
      radioElement.disabled = false;
    }
  }

  bookingDateSelect.addEventListener('change', updateSlotsDisplay);
  updateSlotsDisplay(); // Initial load run

  // Handle Form Submission and Ticket Issuance
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const devoteeName = document.getElementById('devoteeName').value.trim();
    const devoteePhone = document.getElementById('devoteePhone').value.trim();
    const pujaType = document.getElementById('pujaType').value;
    const selectedDate = bookingDateSelect.value;
    
    // Find checked radio button for slot
    const selectedSlotRadio = document.querySelector('input[name="timeSlot"]:checked');
    if (!selectedSlotRadio) {
      alert("Please select an available time slot.");
      return;
    }
    const selectedSlotId = selectedSlotRadio.id;
    const selectedSlotValue = selectedSlotRadio.value;

    const storageKey = getStorageKey(selectedDate);
    const currentSlots = JSON.parse(localStorage.getItem(storageKey));

    if (currentSlots[selectedSlotId] <= 0) {
      alert("Apologies, this slot has just filled up! Please choose another one.");
      updateSlotsDisplay();
      return;
    }

    // Decrement slot availability
    currentSlots[selectedSlotId]--;
    localStorage.setItem(storageKey, JSON.stringify(currentSlots));

    // Generate random Ticket details
    const randomTicketNumber = 'SSG-' + Math.floor(1000 + Math.random() * 9000);
    const randomBarcode = 'SSG' + Math.floor(10000000000 + Math.random() * 90000000000);

    // Populate Modal
    document.getElementById('ticketId').textContent = randomTicketNumber;
    document.getElementById('ticketDate').textContent = selectedDate;
    document.getElementById('ticketDevoteeName').textContent = devoteeName;
    document.getElementById('ticketPujaType').textContent = pujaType;
    document.getElementById('ticketTimeSlot').textContent = selectedSlotValue;
    document.getElementById('ticketBarcodeText').textContent = randomBarcode;

    // Show ticket Modal
    ticketModal.classList.add('active');

    // Reset Form
    bookingForm.reset();
    updateSlotsDisplay();
  });

  // Ticket Modal Controls
  btnCloseModal.addEventListener('click', () => {
    ticketModal.classList.remove('active');
  });

  // Close modal when clicking outer backdrop
  ticketModal.addEventListener('click', (e) => {
    if (e.target === ticketModal) {
      ticketModal.classList.remove('active');
    }
  });

  // Print Ticket function
  btnPrintTicket.addEventListener('click', () => {
    window.print();
  });


  // ==========================================
  // 6. Media Gallery Dynamic Rendering & Filtering
  // ==========================================
  const galleryGrid = document.getElementById('galleryGrid');
  const yearCardsContainer = document.getElementById('yearCardsContainer');
  const activeGalleryContainer = document.getElementById('activeGalleryContainer');
  const activeYearTitle = document.getElementById('activeYearTitle');
  const btnBackToYears = document.getElementById('btnBackToYears');
  const yearCards = document.querySelectorAll('.year-card');
  const filterButtons = document.querySelectorAll('.filter-btn');

  let currentYear = '2026';
  let currentCategory = 'all';
  let galleryPhotos = [];

  // Function to load gallery data from manifest.json or fallback to gallery-data.js
  async function loadGalleryData() {
    try {
      const response = await fetch('assets/images/gallery/manifest.json');
      if (!response.ok) {
        throw new Error('Manifest could not be fetched');
      }
      galleryPhotos = await response.json();
      console.log('Successfully loaded gallery data from manifest.json');
    } catch (error) {
      console.warn('Falling back to static GALLERY_PHOTOS due to:', error.message);
      // Fallback to the global array defined in gallery-data.js
      if (typeof GALLERY_PHOTOS !== 'undefined') {
        galleryPhotos = GALLERY_PHOTOS;
      } else {
        galleryPhotos = [];
      }
    }
  }

  function renderGallery() {
    if (!galleryGrid) return;

    galleryGrid.innerHTML = '';

    const filteredPhotos = galleryPhotos.filter(photo => {
      const yearMatch = photo.year === currentYear;
      const categoryMatch = currentCategory === 'all' || photo.category === currentCategory;
      return yearMatch && categoryMatch;
    });

    if (filteredPhotos.length === 0) {
      galleryGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 0; color: var(--text-gray); width: 100%;">
          <i class="fa-solid fa-image-slash" style="font-size: 3rem; margin-bottom: 1rem; color: var(--primary-saffron);"></i>
          <p>No photos available for this category in ${currentYear}.</p>
        </div>
      `;
      return;
    }

    filteredPhotos.forEach((photo, idx) => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.setAttribute('data-category', photo.category);
      item.style.opacity = '0';
      item.style.transform = 'scale(0.95)';
      item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

      item.innerHTML = `
        <img src="${photo.src}" alt="${photo.title}">
        <div class="gallery-overlay">
          <h4>${photo.title}</h4>
          <p>${photo.desc}</p>
        </div>
      `;

      galleryGrid.appendChild(item);

      // Micro-animation cascade delay
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'scale(1)';
      }, idx * 60);
    });
  }

  // Handle Year Card selection
  yearCards.forEach(card => {
    card.addEventListener('click', () => {
      const selectedYear = card.getAttribute('data-year');
      currentYear = selectedYear;
      currentCategory = 'all';

      // Reset category filter buttons class states
      filterButtons.forEach(btn => {
        if (btn.getAttribute('data-filter') === 'all') {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      // Update Sub-Gallery Title
      if (activeYearTitle) {
        activeYearTitle.textContent = `${currentYear} Utsav Album`;
      }

      // Hide Cards container, show active gallery grid
      if (yearCardsContainer) yearCardsContainer.classList.add('hidden');
      if (activeGalleryContainer) activeGalleryContainer.classList.remove('hidden');

      renderGallery();
    });
  });

  // Handle Back to Year Albums click
  if (btnBackToYears) {
    btnBackToYears.addEventListener('click', () => {
      if (activeGalleryContainer) activeGalleryContainer.classList.add('hidden');
      if (yearCardsContainer) yearCardsContainer.classList.remove('hidden');
    });
  }

  // Handle Category filtering selection
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-filter');
      renderGallery();
    });
  });

  // Load the data, then prepare components
  loadGalleryData().then(() => {
    // Gallery is rendered when clicking a card. Ensure containers are clean on initialization.
    if (yearCardsContainer) yearCardsContainer.classList.remove('hidden');
    if (activeGalleryContainer) activeGalleryContainer.classList.add('hidden');
  });
});
