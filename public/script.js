document.addEventListener('DOMContentLoaded', () => {
    const talksContainer = document.getElementById('talks-container');
    const categorySearchInput = document.getElementById('category-search');
    let allTalks = [];

    const eventStartTime = new Date();
    eventStartTime.setHours(10, 0, 0, 0); // Set event start to 10:00 AM today

    const fetchTalks = async () => {
        try {
            const response = await fetch('/api/talks');
            const data = await response.json();
            allTalks = data;
            renderTalks(allTalks);
        } catch (error) {
            console.error('Error fetching talks:', error);
            talksContainer.innerHTML = '<p>Failed to load event schedule. Please try again later.</p>';
        }
    };

    const renderTalks = (talksToRender) => {
        talksContainer.innerHTML = '';
        let currentTime = new Date(eventStartTime);

        talksToRender.forEach((talk, index) => {
            const talkCard = document.createElement('div');
            talkCard.classList.add('talk-card');

            const startTime = new Date(currentTime);
            const endTime = new Date(currentTime.getTime() + talk.duration * 60 * 1000);

            const formatTime = (date) => {
                return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            };

            let timeSlot = `${formatTime(startTime)} - ${formatTime(endTime)}`;

            if (talk.id === 'lunch') {
                talkCard.classList.add('lunch-break');
                talkCard.innerHTML = `
                    <h3 class="talk-title">${talk.title}</h3>
                    <p class="time">${timeSlot}</p>
                    <p class="description">${talk.description}</p>
                `;
            } else {
                talkCard.innerHTML = `
                    <h3 class="talk-title">${talk.title}</h3>
                    <p class="time">${timeSlot}</p>
                    <p class="speakers">Speakers: ${talk.speakers.join(', ')}</p>
                    <p class="category">Categories: ${talk.category.join(', ')}</p>
                    <p class="description">${talk.description}</p>
                `;
            }
            talksContainer.appendChild(talkCard);

            currentTime = new Date(endTime);
            // Add transition time if it's not the last talk and not a lunch break followed by another talk
            if (index < talksToRender.length - 1 && talk.id !== 'lunch') {
                currentTime.setMinutes(currentTime.getMinutes() + 10); // 10 minutes transition
            }
        });
    };

    categorySearchInput.addEventListener('keyup', (event) => {
        const searchTerm = event.target.value.toLowerCase().trim();
        if (searchTerm === '') {
            renderTalks(allTalks);
            return;
        }

        const filteredTalks = allTalks.filter(talk =>
            talk.category.some(cat => cat.toLowerCase().includes(searchTerm))
        );
        renderTalks(filteredTalks);
    });

    fetchTalks();
});
