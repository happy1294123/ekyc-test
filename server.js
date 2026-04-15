const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;
const BERIFY_APIKEY_ID = process.env.BERIFY_APIKEY_ID || 3000;
const BERIFY_SECRETKEY = process.env.BERIFY_SECRETKEY || 3000;
const BERIFY_REDIRECTURL = process.env.BERIFY_REDIRECTURL || 3000;

const NAME_FILE = path.join(__dirname, 'name.json');

// Ensure the JSON file exists with an empty array
if (!fs.existsSync(NAME_FILE)) {
  try {
    fs.writeFileSync(NAME_FILE, JSON.stringify([]), 'utf8');
    console.log(`Created ${NAME_FILE}`);
  } catch (e) {
    console.error('Failed to create name.json:', e);
  }
} else {
  console.log(`${NAME_FILE} already exists`);
}

app.use(express.static(path.join(__dirname)));

app.get('/api/greet', async (req, res) => {
  const name = req.query.name || 'World';
  const now = new Date();
	const timestamp = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, -8)

  // Read current data
  let data = [];
  try {
    const raw = fs.readFileSync(NAME_FILE, 'utf8');
    data = JSON.parse(raw);
    if (!Array.isArray(data)) data = [];
  } catch (e) {
    // If file is corrupt, start fresh
    console.error('Failed to read or parse name.json, starting fresh:', e);
    data = [];
  }

  // Append new entry
  data.push({ name, timestamp });

  // Write back
  try {
    fs.writeFileSync(NAME_FILE, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Logged name: ${name} at ${timestamp}`);

		// create berify link
		const response = await fetch('https://backend.berify.me/api/thirdParty/createToken', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
						apiKeyId: BERIFY_APIKEY_ID,
						secretKey: BERIFY_SECRETKEY,
						redirectUrl: BERIFY_REDIRECTURL
					})
		});
		const berifyRes = await response.json();
		const href = `https://idv.berify.me/?token=${berifyRes.sessionToken}`
		res.json({ message: href });
  } catch (e) {
    console.error(e);
  }

});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});