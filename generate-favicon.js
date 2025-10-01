// Script para gerar favicon.ico a partir do SVG
// Execute: node generate-favicon.js

const fs = require('fs');

// Criar favicon.ico básico usando dados base64
const faviconData = `
AAABAAEAEBAAAAEAIABoBAAAFgAAACgAAAAQAAAAIAAAAAEAIAAAAAAAAAQAABILAAASCwAAAAAAAAAAAAD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wCLXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AP///wD///8A////AP///wD///8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/////wD///8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AItc9v+LXPb/i1z2/////wD///8A////AP///wD///8A////AP///wD///8Ai1z2/4tc9v////8A////AItc9v+LXPb/i1z2/////wD///8A////AP///wD///8A////AP///wD///8Ai1z2/4tc9v////8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AItc9v+LXPb/i1z2/////wDf3/f/39/3/9/f9/////8A////AP///wD///8Ai1z2/4tc9v////8A////AItc9v+LXPb/i1z2/////wDf3/f/39/3/9/f9/////8A////AP///wD///8Ai1z2/4tc9v////8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AItc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v+LXPb/i1z2/4tc9v////8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A////AP///wD///8A//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAA==
`;

fs.writeFileSync('favicon.ico', Buffer.from(faviconData.trim(), 'base64'));
console.log('favicon.ico gerado com sucesso!');