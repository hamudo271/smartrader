'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export default function MyPage() {
    const { user, login } = useAuth(); // login to update user context after change
    const [nickname, setNickname] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        if (user) {
            setNickname(user.nickname);
        } else {
            router.push('/login');
        }
    }, [user, router]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (newPassword && newPassword !== confirmNewPassword) {
            setError('새 비밀번호가 일치하지 않습니다.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await axios.patch('http://localhost:4000/auth/profile', {
                nickname,
                currentPassword: newPassword ? currentPassword : undefined, // Only send current password if changing password
                password: newPassword || undefined,
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local user context
            const updatedUser = { ...user!, nickname };
            // We need to keep the token, just update the user info in context/storage
            const currentToken = localStorage.getItem('token');
            if (currentToken) {
                login(currentToken, updatedUser);
            }

            setMessage('회원정보가 수정되었습니다.');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
        } catch (err: any) {
            setError(err.response?.data?.message || '회원정보 수정에 실패했습니다.');
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        마이페이지
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        회원정보를 확인하고 수정할 수 있습니다.
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleUpdate}>
                    <div className="rounded-md shadow-sm space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
                            <Input
                                value={user.email}
                                disabled
                                className="bg-gray-100 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">닉네임</label>
                            <Input
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                placeholder="닉네임"
                            />
                        </div>

                        <div className="border-t pt-4 mt-4">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">비밀번호 변경</h3>
                            <div className="space-y-3">
                                <Input
                                    type="password"
                                    placeholder="현재 비밀번호 (변경 시 입력)"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                />
                                <Input
                                    type="password"
                                    placeholder="새 비밀번호"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                                <Input
                                    type="password"
                                    placeholder="새 비밀번호 확인"
                                    value={confirmNewPassword}
                                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {(message || error) && (
                        <div className={`text-sm text-center ${error ? 'text-red-500' : 'text-blue-500'}`}>
                            {error || message}
                        </div>
                    )}

                    <div>
                        <Button
                            type="submit"
                            fullWidth
                            className="bg-[#4B68FF]"
                        >
                            정보 수정 저장
                        </Button>
                    </div>

                    <div className="text-center">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.push('/')}
                        >
                            메인으로 돌아가기
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
