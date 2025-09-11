// flashcards.js content - Encapsulated in an IIFE
(function() {

    console.log("flashcards.js loaded and starting execution (inside IIFE).");

    /**
     * Adjust font size for a single flashcard
     * Base font: 16pt, shrink only if content overflows, respect padding
     */
function adjustFontSizeToFit(flashcard, baseFontSizePt = 18, minFontSizePt = 12) {
    const content = flashcard.querySelector('.content');
    if (!content) return;

    // reset any previous sizing
    content.style.removeProperty('height');

    // Step 1: Start at base font
    const basePx = baseFontSizePt * 1.333; // 16pt ≈ 21.33px
    const minPx = minFontSizePt * 1.333;
    content.style.fontSize = `${basePx}px`;

    // compute available height inside flashcard, accounting for padding
   const style = window.getComputedStyle(content);
    const paddingTop = parseFloat(style.paddingTop);
    const paddingBottom = parseFloat(style.paddingBottom);
    const availableHeight = flashcard.clientHeight - paddingTop - paddingBottom;

    // Step 3: Shrink ONLY if content exceeds available height
    const TOLERANCE = 5; // pixels
    let currentPx = basePx;
    while (content.scrollHeight - availableHeight > TOLERANCE && currentPx > minPx) {
        currentPx -= 0.5;
        content.style.fontSize = `${currentPx}px`;
    }

    // ensure content fills height
    content.style.height = '100%';
    // change title font size to base
    content.children[0].style.fontSize = `${basePx}px`
}


    /**
     * Apply font sizing to all flashcards individually
     */
    function applyFontSizes() {
        document.querySelectorAll('.flashcard').forEach(card => {
            adjustFontSizeToFit(card);
        });
    }

    // Helper function to update toggle switch UI
    function updateToggleUI(toggleElement, isActive, activeText, inactiveText) {
        const statusSpan = toggleElement.querySelector('.toggle-status');
        toggleElement.setAttribute('aria-pressed', isActive);
        if (isActive) {
            toggleElement.classList.add('active');
            statusSpan.textContent = activeText;
        } else {
            toggleElement.classList.remove('active');
            statusSpan.textContent = inactiveText;
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        console.log("DOMContentLoaded fired. Attempting to fetch flashcards.md.");

        fetch('flashcards.md')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.text();
            })
            .then(markdownText => {
                console.log("flashcards.md fetched successfully. Parsing content.");
                const flashcardContainer = document.getElementById('flashcard-container');
                const lines = markdownText.split('\n').map(line => line.trim());

                let flashcardPairs = [];
                let currentLineIndex = 0;

                while (currentLineIndex < lines.length) {
                    if (lines[currentLineIndex] === '---') {
                        currentLineIndex++;

                        let frontRef = lines[currentLineIndex];
                        if (!frontRef || frontRef === '---') { currentLineIndex++; continue; }
                        currentLineIndex++;

                        let frontVerseTextLines = [];
                        while (currentLineIndex < lines.length && lines[currentLineIndex] !== '---') {
                            frontVerseTextLines.push(lines[currentLineIndex]);
                            currentLineIndex++;
                        }
                        const frontVerseText = frontVerseTextLines.filter(line => line !== '').join('<br>');

                        if (currentLineIndex >= lines.length || lines[currentLineIndex] !== '---') { currentLineIndex++; continue; }
                        currentLineIndex++;

                        let backRef = lines[currentLineIndex];
                        if (!backRef || backRef === '---') { currentLineIndex++; continue; }
                        currentLineIndex++;

                        let backVerseTextLines = [];
                        while (currentLineIndex < lines.length && lines[currentLineIndex] !== '---') {
                            backVerseTextLines.push(lines[currentLineIndex]);
                            currentLineIndex++;
                        }
                        const backVerseText = backVerseTextLines.filter(line => line !== '').join('<br>');

                        flashcardPairs.push({
                            front: { ref: frontRef, text: frontVerseText },
                            back: { ref: backRef, text: backVerseText }
                        });

                    } else {
                        currentLineIndex++;
                    }
                }

                // Generate HTML for all flashcards
                let htmlContent = '';
                for (let i = 0; i < flashcardPairs.length; i += 4) {
                    // Front side
                    htmlContent += '<div class="print-page">';
                    htmlContent += '<div class="flashcard-grid front-side">';
                    for (let j = 0; j < 4; j++) {
                        if (flashcardPairs[i + j]) {
                            const { ref, text } = flashcardPairs[i + j].front;
                            htmlContent += `<div class="flashcard"><div class="content"><span class="flashcard-reference">${ref}</span><span class="chinese-text">${text}</span></div></div>`;
                        } else {
                            htmlContent += '<div class="flashcard"></div>';
                        }
                    }
                    htmlContent += '</div></div>';

                    // Back side
                    htmlContent += '<div class="print-page">';
                    htmlContent += '<div class="flashcard-grid back-side">';
                    for (let j = 0; j < 4; j++) {
                        if (flashcardPairs[i + j]) {
                            const { ref, text } = flashcardPairs[i + j].back;
                            htmlContent += `<div class="flashcard"><div class="content"><span class="flashcard-reference">${ref}</span><span class="english-text">${text}</span></div></div>`;
                        } else {
                            htmlContent += '<div class="flashcard"></div>';
                        }
                    }
                    htmlContent += '</div></div>';
                }

                flashcardContainer.innerHTML = htmlContent;
                console.log("Flashcards HTML generated and injected.");

                // Apply per-card font sizing
                applyFontSizes();

                // Re-apply adjustments on window resize
                window.addEventListener('resize', applyFontSizes);

                // --- Toggle Punctuation Line Breaks Button Logic ---
                const toggleLineBreakElement = document.getElementById('toggleLineBreak');
                const punctuationModeInfo = document.querySelector('.punctuation-mode-info');
                if (toggleLineBreakElement) {
                    // Load saved state from localStorage
                    const savedLineBreakMode = localStorage.getItem('preferPunctuationBreaksActive');
                    const isLineBreakActive = (savedLineBreakMode === 'true');
                    if (isLineBreakActive) {
                        document.body.classList.add('prefer-punctuation-breaks');
                    }
                    updateToggleUI(toggleLineBreakElement, isLineBreakActive, 'Punctuation', 'Default');
                    punctuationModeInfo.style.display = isLineBreakActive ? 'block' : 'none';

                    toggleLineBreakElement.addEventListener('click', () => {
                        const isActive = document.body.classList.toggle('prefer-punctuation-breaks');
                        localStorage.setItem('preferPunctuationBreaksActive', isActive);
                        updateToggleUI(toggleLineBreakElement, isActive, 'Punctuation', 'Default');
                        punctuationModeInfo.style.display = isActive ? 'block' : 'none';
                        applyLayoutAdjustments();
                    });
                }

                // --- Toggle Bible Verse Mode Button Logic ---
                const toggleBibleVerseModeElement = document.getElementById('toggleBibleVerseMode');
                const bibleModeInfo = document.querySelector('.bible-mode-info');

                if (toggleBibleVerseModeElement) {
                    // Load saved state from localStorage
                    const savedBibleVerseMode = localStorage.getItem('bibleVerseModeActive');
                    const isBibleVerseActive = (savedBibleVerseMode === 'true');
                    if (isBibleVerseActive) {
                        document.body.classList.add('bible-verse-mode');
                    }
                    updateToggleUI(toggleBibleVerseModeElement, isBibleVerseActive, 'Bible Mode', 'Normal Mode');
                    bibleModeInfo.style.display = isBibleVerseActive ? 'block' : 'none';

                    toggleBibleVerseModeElement.addEventListener('click', () => {
                        const isActive = document.body.classList.toggle('bible-verse-mode');
                        localStorage.setItem('bibleVerseModeActive', isActive);
                        updateToggleUI(toggleBibleVerseModeElement, isActive, 'Bible Mode', 'Normal Mode');
                        bibleModeInfo.style.display = isActive ? 'block' : 'none';
                        applyLayoutAdjustments();
                    });
                }

                // --- Title Textbox Logic ---
                const titleInput = document.getElementById('flashcardTitle');
                if (titleInput) {
                    // Load saved title from localStorage if available
                    const savedTitle = localStorage.getItem('flashcardSetTitle');
                    if (savedTitle) {
                        titleInput.value = savedTitle;
                        document.title = `Flashcards - ${savedTitle}`;
                    }

                    // Update title on Enter key press
                    titleInput.addEventListener('keypress', (event) => {
                        if (event.key === 'Enter') {
                            const newTitle = titleInput.value.trim();
                            if (newTitle) {
                                document.title = `Flashcards - ${newTitle}`;
                                localStorage.setItem('flashcardSetTitle', newTitle); // Save to local storage
                            } else {
                                document.title = 'Flashcards'; // Default title
                                localStorage.removeItem('flashcardSetTitle'); // Remove from local storage
                            }
                            titleInput.blur();
                        }
                    });
                }

            })
            .catch(error => {
                console.error('Error loading flashcards:', error);
                document.getElementById('flashcard-container').innerHTML = '<p style="color: red;">Failed to load flashcards. Please ensure "flashcards.md" exists and is accessible. Check console for details.</p>';
            });
    });

})(); // End of IIFE
