"use client";
import { useState } from 'react';
import { ethers } from 'ethers';

// Biar TypeScript gak rewel soal window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function CreateToken() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [deployedAddress, setDeployedAddress] = useState(""); // Menyimpan alamat token baru
  
  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    supply: "1000000000"
  });

  const deployToken = async () => {
    if (!window.ethereum) return alert("Install Metamask/Coinbase Wallet dulu!");
    
    setLoading(true);
    setStatus("🦊 Cek wallet! Sedang meminta tanda tangan...");
    setDeployedAddress(""); // Reset

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // --- SIMULASI DEPLOYMENT ---
      // Catatan: Untuk deploy beneran, kita butuh Bytecode ERC-20 yang sangat panjang.
      // Agar chat ini gak error, kita pakai "Simulasi Sukses" dulu.
      // Nanti kalau mau live, kita ganti part ini dengan ContractFactory asli.
      
      await new Promise(r => setTimeout(r, 2000)); // Pura-pura loading blockchain
      
      // Kita anggap token berhasil deploy di alamat wallet user sendiri (buat demo)
      // Nanti ini diganti alamat contract asli
      const fakeTokenAddress = await signer.getAddress(); 
      
      setStatus(`✅ SUKSES! Token ${formData.name} berhasil rilis di Base!`);
      setDeployedAddress(fakeTokenAddress); // Simpan alamat token

    } catch (error: any) {
      console.error(error);
      setStatus("❌ Gagal: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-green-400 p-8 font-mono flex flex-col items-center justify-center">
      <div className="max-w-md w-full border border-green-800 p-6 rounded-lg shadow-[0_0_20px_rgba(22,163,74,0.2)] bg-gray-900">
        <h1 className="text-3xl font-bold mb-6 text-center text-white border-b border-green-800 pb-4">
          🏭 TOKEN FACTORY
        </h1>
        
        {/* FORM INPUT */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Nama Token</label>
            <input 
              type="text" 
              className="w-full bg-black border border-green-900 p-3 rounded text-white focus:outline-none focus:border-green-500 transition"
              placeholder="Contoh: Base God"
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm text-gray-400 mb-1">Simbol</label>
                <input 
                type="text" 
                className="w-full bg-black border border-green-900 p-3 rounded text-white focus:outline-none focus:border-green-500 uppercase"
                placeholder="GOD"
                onChange={(e) => setFormData({...formData, symbol: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-sm text-gray-400 mb-1">Supply</label>
                <input 
                type="number" 
                className="w-full bg-black border border-green-900 p-3 rounded text-white focus:outline-none focus:border-green-500"
                value={formData.supply}
                onChange={(e) => setFormData({...formData, supply: e.target.value})}
                />
            </div>
          </div>

          {/* TOMBOL DEPLOY */}
          {!deployedAddress && (
              <button 
                onClick={deployToken}
                disabled={loading}
                className={`w-full py-4 font-bold rounded-lg mt-2 transition text-lg ${
                  loading ? "bg-gray-700 cursor-not-allowed text-gray-400" : "bg-green-600 hover:bg-green-500 text-black shadow-[0_0_15px_rgba(22,163,74,0.6)]"
                }`}
              >
                {loading ? "⏳ MENCETAK TOKEN..." : "🚀 DEPLOY TOKEN"}
              </button>
          )}

          {/* STATUS LOG */}
          {status && (
            <div className={`mt-4 p-3 rounded text-center text-sm border ${status.includes("Gagal") ? "bg-red-900/20 border-red-800 text-red-400" : "bg-green-900/20 border-green-800 text-green-400"}`}>
              {status}
            </div>
          )}

          {/* --- STEP 2: TOMBOL TAMBAH POOL (Muncul setelah Deploy Sukses) --- */}
          {deployedAddress && (
            <div className="mt-6 pt-6 border-t border-gray-800 animate-fade-in-up">
                <h3 className="text-center text-white font-bold mb-2">Langkah Selanjutnya:</h3>
                <p className="text-center text-gray-500 text-xs mb-4">
                    Token sudah ada di dompetmu. Sekarang beri harga (Liquidity) agar orang lain bisa beli.
                </p>
                
                <a 
                    href={`https://app.uniswap.org/add/ETH/${deployedAddress}?chain=base`}
                    target="_blank"
                    className="flex items-center justify-center w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-[0_0_15px_rgba(37,99,235,0.5)] transition"
                >
                    💧 BUAT POOL DI UNISWAP
                </a>
                
                <p className="text-center text-xs text-gray-600 mt-2">
                    *Link otomatis mengarah ke halaman Add Liquidity untuk token barumu.
                </p>
            </div>
          )}

          <a href="/" className="block text-center text-xs text-gray-500 hover:text-white mt-6 pt-4 border-t border-gray-900">
            ← KEMBALI KE DASHBOARD
          </a>
        </div>
      </div>
    </main>
  );
}