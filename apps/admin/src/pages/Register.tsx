/**
 * Admin Registration Page
 * Create a new admin account with a secret code
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button, Input, Card, Spinner } from '@heroui/react';
import { Mail, Lock, User, Phone, Building, ShieldCheck, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { register } = useAdmin();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        company: '',
        adminCode: ''
    });

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // In a real app, you'd use the register function from context
            // which we'll add in the next step
            await (register as any)(formData);
            navigate('/');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
            {/* Background animation - Same as Login */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div
                    className="absolute w-96 h-96 bg-blue-500/20 rounded-full -top-20 -left-20 blur-3xl"
                    animate={{ x: [0, 20, 0], y: [0, 30, 0] }}
                    transition={{ duration: 8, repeat: Infinity }}
                />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-lg"
            >
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-white mb-2">Create Admin Account</h1>
                    <p className="text-gray-400">Join the Globex Logistics Team</p>
                </div>

                <Card className="p-6 bg-gray-800/50 backdrop-blur-xl border border-gray-700">
                    <form onSubmit={handleRegister} className="space-y-4">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3"
                            >
                                <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-200">{error}</p>
                            </motion.div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Full Name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                startContent={<User size={18} className="text-gray-500" />}
                                required
                            />
                            <Input
                                label="Email"
                                type="email"
                                placeholder="john@globex.com"
                                value={formData.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                                startContent={<Mail size={18} className="text-gray-500" />}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="Phone (Optional)"
                                placeholder="+1 234..."
                                value={formData.phone}
                                onChange={(e) => handleChange('phone', e.target.value)}
                                startContent={<Phone size={18} className="text-gray-500" />}
                            />
                            <Input
                                label="Company"
                                placeholder="Globex Canada"
                                value={formData.company}
                                onChange={(e) => handleChange('company', e.target.value)}
                                startContent={<Building size={18} className="text-gray-500" />}
                            />
                        </div>

                        <Input
                            type={showPassword ? 'text' : 'password'}
                            label="Password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => handleChange('password', e.target.value)}
                            startContent={<Lock size={18} className="text-gray-500" />}
                            endContent={
                                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            }
                            required
                        />

                        <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                            <Input
                                label="Admin Registration Code"
                                placeholder="Enter secret code"
                                value={formData.adminCode}
                                onChange={(e) => handleChange('adminCode', e.target.value)}
                                startContent={<ShieldCheck size={18} className="text-blue-400" />}
                                description="Required to grant admin privileges"
                                required
                                classNames={{
                                    input: "text-blue-100 font-mono tracking-wider",
                                    label: "text-blue-300"
                                }}
                            />
                        </div>

                        <Button
                            type="submit"
                            color="primary"
                            variant="shadow"
                            size="lg"
                            className="w-full font-bold"
                            disabled={isLoading}
                            startContent={isLoading && <Spinner size="sm" color="white" />}
                        >
                            {isLoading ? 'Creating Account...' : 'Register as Admin'}
                        </Button>

                        <p className="text-center text-sm text-gray-400 mt-4">
                            Already have an account?{' '}
                            <Link to="/login" className="text-blue-400 hover:underline font-medium">
                                Log In
                            </Link>
                        </p>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default RegisterPage;
