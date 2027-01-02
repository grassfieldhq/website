// The bare address: French for a browser in French, English for the others.
location.replace(navigator.language.toLowerCase().startsWith('fr') ? '/fr/' : '/en/');
