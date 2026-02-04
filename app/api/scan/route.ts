import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET() {
  try {
    const response = await axios.get("https://api.geckoterminal.com/api/v2/networks/base/trending_pools?include=dex,base_token");
    const pools = response.data.data;
    // We need included token data to get the specific address
    const included = response.data.included || [];

    const degenPools = pools.map((pool: any) => {
        const attr = pool.attributes;
        const dexId = pool.relationships?.dex?.data?.id || "unknown";
        
        // 1. Find Token Address (to construct swap link)
        const baseTokenId = pool.relationships?.base_token?.data?.id; // format: base_0x123...
        const tokenAddress = baseTokenId ? baseTokenId.split('_')[1] : ""; 

        // 2. Determine Snipe Link based on DEX
        let swapUrl = "https://dexscreener.com/base/" + attr.address; // Default to DexScreener
        
        if (dexId.includes('aerodrome')) {
            swapUrl = `https://aerodrome.finance/swap?outputCurrency=${tokenAddress}`;
        } else if (dexId.includes('uniswap')) {
            swapUrl = `https://app.uniswap.org/swap?outputCurrency=${tokenAddress}&chain=base`;
        } else if (dexId.includes('baseswap')) {
            swapUrl = `https://baseswap.fi/swap?outputCurrency=${tokenAddress}`;
        } else if (dexId.includes('sushi')) {
             swapUrl = `https://www.sushi.com/swap?chainId=8453&token1=${tokenAddress}`;
        }

        // 3. Calculate Degen APR
        const volume24h = parseFloat(attr.volume_usd.h24) || 0;
        const liquidity = parseFloat(attr.reserve_in_usd) || 1;
        const estimatedAPR = ((volume24h * 0.003 * 365) / liquidity) * 100;

        return {
            name: attr.name,
            dex: dexId,
            price: parseFloat(attr.base_token_price_usd),
            apr: estimatedAPR,
            volume: volume24h,
            liquidity: liquidity,
            chartUrl: `https://dexscreener.com/base/${attr.address}`, // Chart Link
            swapUrl: swapUrl, // Direct Snipe Link
            address: tokenAddress
        };
    })
    .sort((a: any, b: any) => b.apr - a.apr)
    .slice(0, 10);

    return NextResponse.json({ status: "success", data: degenPools });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ status: "error", message: "Failed to scan market" }, { status: 500 });
  }
}