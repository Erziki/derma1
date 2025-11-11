"use client"

import { useState } from "react"
import { User, Lock, Eye, EyeOff } from "lucide-react"

export default function AdminLogin({ setIsLoggedIn }) {
  const [loginData, setLoginData] = useState({ username: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = (e) => {
    e.preventDefault()
    setError("")
    
    if (loginData.username === "admin" && loginData.password === "admin123") {
      setIsLoggedIn(true)
      setLoginData({ username: "", password: "" })
    } else {
      setError("Invalid credentials. Please try again.")
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 min-h-screen flex items-center justify-center">
      <div className="w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-teal-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <User className="text-white" size={40} />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              Admin Login
            </h2>
            <p className="text-gray-600 mt-2">Access the dashboard</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <User size={16} className="text-teal-600" />
                Username
              </label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-teal-500 transition"
                placeholder="Enter username"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Lock size={16} className="text-teal-600" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-teal-500 transition pr-12"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm animate-in fade-in duration-300">
                {error}
              </div>
            )}
            
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white font-semibold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] duration-300"
            >
              Login to Dashboard
            </button>
          </form>
          
          <div className="mt-6 p-4 bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl border border-teal-200">
            <p className="text-xs text-gray-700">
              <strong className="text-teal-700">Demo credentials:</strong>
              <br />
              Username: <span className="font-mono bg-white px-2 py-0.5 rounded">admin</span>
              <br />
              Password: <span className="font-mono bg-white px-2 py-0.5 rounded">admin123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}