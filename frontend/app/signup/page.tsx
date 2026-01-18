
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import axios from 'axios';
import Link from 'next/link';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [nickname, setNickname] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [isCodeSent, setIsCodeSent] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSendCode = async () => {
        if (!email) {
            setError('이메일을 입력해주세요.');
            return;
        }
        try {
            await axios.post('http://localhost:4000/auth/send-code', { email });
            setIsCodeSent(true);
            alert('인증번호가 발송되었습니다. (서버 로그를 확인하세요)');
        } catch (err: any) {
            setError('인증번호 발송에 실패했습니다.');
        }
    };

    const handleVerifyCode = async () => {
        if (!verificationCode) {
            setError('인증번호를 입력해주세요.');
            return;
        }
        try {
            await axios.post('http://localhost:4000/auth/verify-code', { email, code: verificationCode });
            setIsVerified(true);
            alert('이메일 인증이 완료되었습니다.');
        } catch (err: any) {
            setError('인증번호가 올바르지 않습니다.');
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isVerified) {
            setError('이메일 인증을 완료해주세요.');
            return;
        }
        if (password !== passwordConfirm) {
            setError('비밀번호가 일치하지 않습니다.');
            return;
        }

        try {
            await axios.post('http://localhost:4000/auth/register', {
                email,
                password,
                nickname,
            });
            alert('회원가입이 완료되었습니다. 로그인해주세요.');
            router.push('/login');
        } catch (err: any) {
            setError(err.response?.data?.message || '회원가입에 실패했습니다.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4 py-12">
            <div className="w-full max-w-[400px]">
                <h1 className="text-[28px] font-bold text-[#0A0E15] text-center mb-2">
                    자 이제 간단하게
                    <br />
                    회원가입해 볼까요?
                </h1>
                <p className="text-center text-[#8B95A1] mb-10">
                    이미 계정이 있으신가요?{' '}
                    <Link href="/login" className="text-[#4B68FF] underline">
                        로그인하기
                    </Link>
                </p>

                <form onSubmit={handleSignup} className="space-y-6">
                    <div className="space-y-2">
                        <div className="flex space-x-2">
                            <Input
                                type="email"
                                placeholder="이메일을 입력해주세요"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isVerified}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                className="whitespace-nowrap"
                                onClick={handleSendCode}
                                disabled={isVerified || isCodeSent}
                            >
                                {isVerified ? '인증완료' : '인증번호 발송'}
                            </Button>
                        </div>
                    </div>

                    {isCodeSent && !isVerified && (
                        <div className="space-y-2">
                            <div className="flex space-x-2">
                                <Input
                                    placeholder="인증번호를 입력해주세요"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value)}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="whitespace-nowrap"
                                    onClick={handleVerifyCode}
                                >
                                    인증확인
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Input
                            type="password"
                            placeholder="비밀번호를 입력해주세요"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <Input
                            type="password"
                            placeholder="비밀번호를 한번 더 입력해주세요"
                            value={passwordConfirm}
                            onChange={(e) => setPasswordConfirm(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex space-x-2">
                            <Input
                                placeholder="닉네임을 입력해주세요"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                            />
                            <Button type="button" variant="outline" className="whitespace-nowrap">
                                중복확인
                            </Button>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="pt-4">
                        <Button
                            type="submit"
                            fullWidth
                            disabled={!email || !password || !nickname || !isVerified}
                            className={`${email && password && nickname && isVerified
                                ? 'bg-[#4B68FF]'
                                : 'bg-[#E9EBEF] text-[#9EA4AA]'
                                }`}
                        >
                            회원가입 완료
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
