"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link'; // Import Navigation Link

export default function Home() {
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/scan')
      .then((res) => res.json())
      .then((data) => {
        if(data.data) setPools(data.data);
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-black text-white p-4 font-mono">
      <div className="max-w-3xl mx-auto">
        
        {/* --- HEADER WITH NAVIGATION --- */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray-800 pb-6">
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-black text-green-500 tracking-tighter">
              ☠️ DEGEN SNIPER
            </h1>
            <p className="text-gray-500 text-sm">Base Network • High APR Hunter</p>
          </div>

          {/* Button to Token Factory */}
          <Link 
            href="/create" 
            className="mt-4 md:mt-0 bg-gray-800 hover:bg-green-600 hover:text-black border border-green-600 text-green-500 font-bold py-2 px-6 rounded-full transition shadow-[0_0_10px_rgba(22,163,74,0.3)] flex items-center gap-2"
          >
            🏭 CREATE YOUR COIN
          </Link>
        </div>
        {/* ----------------------------------- */}

        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 mt-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
            <p className="animate-pulse text-green-400">SCANNING BLOCKCHAIN...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pools.map((pool: any, index: number) => (
              <div key={index} className="bg-gray-900 border border-gray-800 p-4 rounded-lg hover:border-green-600 transition duration-300 shadow-lg group">
                
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2 group-hover:text-green-400 transition">
                      <span className="text-green-500">#{index + 1}</span> {pool.name}
                    </h2>
                    <span className="text-xs text-gray-400 bg-black px-2 py-0.5 rounded uppercase border border-gray-800">
                      ON {pool.dex.replace(/-/g, ' ')}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-yellow-400">{pool.apr.toFixed(0)}%</div>
                    <div className="text-xs text-gray-500">EST. APR</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs md:text-sm text-gray-400 mb-4 bg-black/30 p-2 rounded border border-gray-800/50">
                  <div>
                    <p className="text-gray-600">PRICE</p>
                    <p className="text-white">${pool.price.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">LIQUIDITY</p>
                    <p className="text-white">${pool.liquidity.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">VOLUME 24H</p>
                    <p className="text-white">${pool.volume.toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a 
                    href={pool.chartUrl} 
                    target="_blank"
                    className="flex items-center justify-center bg-gray-800 hover:bg-gray-700 text-blue-400 font-bold py-3 rounded transition"
                  >
                    📊 CHART
                  </a>
                  <a 
                    href={pool.swapUrl} 
                    target="_blank" 
                    className="flex items-center justify-center bg-green-600 hover:bg-green-500 text-black font-bold py-3 rounded transition shadow-[0_0_15px_rgba(22,163,74,0.5)]"
                  >
                    🔫 SNIPE
                  </a>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}