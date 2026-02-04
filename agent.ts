import axios from "axios";
import { NeynarAPIClient } from "@neynar/nodejs-sdk";
import * as dotenv from "dotenv";

dotenv.config();

// --- SETUP NEYNAR ---
const neynarClient = new NeynarAPIClient({ 
    apiKey: process.env.NEYNAR_API_KEY! 
});
const SIGNER_UUID = process.env.NEYNAR_SIGNER_UUID!;

// --- CONFIGURATION ---
const MIN_APR = 500;            // Min APR 500%
const MIN_VOLUME = 10000;       // Min Volume $10,000 (to filter trash)
const SCAN_INTERVAL = 120000;   // Scan every 2 minutes
const POST_COOLDOWN = 4 * 60 * 60 * 1000; // Limit: Post max once every 4 hours

// --- STATE MANAGEMENT ---
const postedTokens = new Set<string>(); // History of posted tokens
let lastPostTime = 0; // Timestamp of the last successful post

// --- MAIN SCANNER FUNCTION ---
async function runMarketScanner() {
    try {
        const now = Date.now();
        const timeSinceLastPost = now - lastPostTime;
        
        // 1. Check Cooldown (Anti-Spam Mechanism)
        if (lastPostTime !== 0 && timeSinceLastPost < POST_COOLDOWN) {
            const minutesLeft = Math.ceil((POST_COOLDOWN - timeSinceLastPost) / 60000);
            console.log(`[${new Date().toLocaleTimeString()}] 💤 Cooldown active. Sleeping for ${minutesLeft} mins...`);
            return;
        }

        console.log(`[${new Date().toLocaleTimeString()}] 🕵️ Scanning Base Market...`);
        
        // 2. Fetch Data from GeckoTerminal
        const response = await axios.get("https://api.geckoterminal.com/api/v2/networks/base/trending_pools?include=dex");
        const pools = response.data.data;

        let foundGem = false;

        for (const pool of pools) {
            const attr = pool.attributes;
            const volume = parseFloat(attr.volume_usd.h24) || 0;
            const liquidity = parseFloat(attr.reserve_in_usd) || 1;
            const price = parseFloat(attr.base_token_price_usd) || 0;
            
            // Calculate APR
            const apr = ((volume * 0.003 * 365) / liquidity) * 100;

            // 3. Selection Logic (Strict Filter)
            // Must satisfy: High APR + Good Volume + Not Posted Before
            if (apr > MIN_APR && volume > MIN_VOLUME && !postedTokens.has(attr.address)) {
                
                foundGem = true;
                const tokenName = attr.name;
                const tokenSymbol = attr.base_token_price_usd ? `$${tokenName.split(" ")[0]}` : "Token";
                const url = `https://dexscreener.com/base/${attr.address}`;

                // 4. Create English Content
                const castContent = `
💎 GEM ALERT ON BASE 💎

${tokenName} is gaining momentum! 🚀
📈 APR: ${apr.toFixed(0)}%
📊 24h Vol: $${volume.toLocaleString()}
💧 Liq: $${liquidity.toLocaleString()}

Price: $${price.toFixed(9)}
Scan here 👇
${url}

#base #degen #crypto #gemhunter
                `;
                
                console.log(`\n🚀 GEM FOUND: ${tokenName} (APR: ${apr.toFixed(0)}%)`);
                console.log("📨 Posting to Farcaster...");

                // 5. Post to Farcaster
                await neynarClient.publishCast({ 
                    signerUuid: SIGNER_UUID, 
                    text: castContent.trim() 
                });
                
                console.log(`✅ SUCCESS! Posted to timeline.`);
                
                // Update State
                postedTokens.add(attr.address);
                lastPostTime = Date.now(); // Reset cooldown timer
                
                break; // Stop loop, only post 1 gem per cycle
            }
        }

        if (!foundGem) {
            console.log("   📉 No gems found matching criteria.");
        }

    } catch (error: any) {
        console.error("❌ Scanner Error:", error.response?.data || error.message);
    }
}

// --- START AGENT ---
async function startBot() {
    console.clear();
    console.log("🤖 BASE GEM HUNTER AGENT: ONLINE");
    console.log("------------------------------------------");
    console.log(`🌍 Language: English`);
    console.log(`⏱️ Post Limit: Max 1 post every ${POST_COOLDOWN / 3600000} hours`);
    console.log(`🎯 Target: APR > ${MIN_APR}% & Vol > $${MIN_VOLUME}`);
    console.log("------------------------------------------\n");

    // Run immediately
    runMarketScanner(); 

    // Loop
    setInterval(runMarketScanner, SCAN_INTERVAL);
}

startBot();