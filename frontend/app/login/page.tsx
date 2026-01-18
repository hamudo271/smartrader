
'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import axios from 'axios';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:4000/auth/login', {
                email,
                password,
            });
            login(response.data.access_token, response.data.user);
        } catch (err: any) {
            setError(err.response?.data?.message || '로그인에 실패했습니다.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">
            <div className="w-full max-w-[400px]">
                <h1 className="text-[36px] font-bold text-[#0A0E15] text-center mb-8">
                    로그인
                </h1>

                <form onSubmit={handleLogin} className="space-y-4">
                    <Input
                        type="email"
                        placeholder="이메일을 입력해주세요"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input
                        type="password"
                        placeholder="비밀번호를 입력해주세요"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <Button
                        type="submit"
                        fullWidth
                        disabled={!email || !password}
                        className={`mt-4 ${email && password ? 'bg-[#4B68FF]' : 'bg-[#E9EBEF] text-[#9EA4AA]'
                            }`}
                    >
                        로그인하기
                    </Button>
                </form>

                <div className="mt-4 flex items-center justify-between text-sm text-[#8B95A1]">
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span>자동 로그인</span>
                    </label>
                    <div className="space-x-4">
                        <Link href="#" className="hover:text-[#0A0E15]">
                            비밀번호 찾기
                        </Link>
                        <Link href="/signup" className="hover:text-[#0A0E15]">
                            회원가입
                        </Link>
                    </div>
                </div>

                <div className="mt-12 relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#E9EBEF]"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-[#8B95A1]">또는</span>
                    </div>
                </div>

                <div className="mt-6 flex justify-center space-x-4">
                    {/* SNS Login Placeholders */}
                    {['Kakao', 'Naver', 'Google', 'Apple'].map((sns) => (
                        <button
                            key={sns}
                            className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500 hover:bg-gray-200"
                        >
                            {sns[0]}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
