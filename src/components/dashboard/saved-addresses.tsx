import React, { useState } from 'react';
import {
    Card,
    CardBody,
    Button,
    Input,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    Chip,
    Tooltip,
    Skeleton
} from '@heroui/react';
import {
    Plus,
    MapPin,
    Home,
    Briefcase,
    Trash2,
    Edit3,
    Check,
    Phone,
    MoreVertical,
    Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    useGetAddresses,
    useCreateAddress,
    useUpdateAddress,
    useDeleteAddress,
    useSetDefaultAddress,
    SavedAddress
} from '../../hooks/useAddresses';

export const SavedAddresses: React.FC = () => {
    const { data: addresses, isLoading } = useGetAddresses();
    const createAddress = useCreateAddress();
    const updateAddress = useUpdateAddress();
    const deleteAddress = useDeleteAddress();
    const setDefaultAddress = useSetDefaultAddress();

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
    const [formData, setFormData] = useState({
        label: '',
        address: '',
        city: '',
        country: '',
        phone: '',
        isDefault: false
    });

    const handleOpenModal = (address?: SavedAddress) => {
        if (address) {
            setEditingAddress(address);
            setFormData({
                label: address.label,
                address: address.address,
                city: address.city,
                country: address.country,
                phone: address.phone || '',
                isDefault: address.isDefault
            });
        } else {
            setEditingAddress(null);
            setFormData({
                label: '',
                address: '',
                city: '',
                country: '',
                phone: '',
                isDefault: false
            });
        }
        onOpen();
    };

    const handleSubmit = async () => {
        if (editingAddress) {
            await updateAddress.mutateAsync({ id: editingAddress.id, data: formData });
        } else {
            await createAddress.mutateAsync(formData);
        }
        onOpenChange();
    };

    const getIcon = (label: string) => {
        const l = label.toLowerCase();
        if (l.includes('home')) return <Home className="w-4 h-4" />;
        if (l.includes('work') || l.includes('office')) return <Briefcase className="w-4 h-4" />;
        return <MapPin className="w-4 h-4" />;
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map(i => <Skeleton key={i} className="rounded-xl h-32" />)}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Shipping Addresses</h3>
                <Button
                    size="sm"
                    color="primary"
                    variant="flat"
                    startContent={<Plus className="w-4 h-4" />}
                    onClick={() => handleOpenModal()}
                    className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                >
                    Add New
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                    {addresses?.map((address) => (
                        <motion.div
                            key={address.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                        >
                            <Card
                                className={`border transition-all duration-300 ${address.isDefault
                                        ? 'border-blue-500 dark:border-blue-400 bg-blue-50/50 dark:bg-blue-900/10'
                                        : 'border-gray-200 dark:border-slate-700'
                                    }`}
                            >
                                <CardBody className="p-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${address.isDefault ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-600'
                                                }`}>
                                                {getIcon(address.label)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-gray-900 dark:text-white capitalize">{address.label}</span>
                                                    {address.isDefault && (
                                                        <Chip size="sm" color="primary" variant="flat" className="text-[10px] h-5">Default</Chip>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{address.address}</p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500">{address.city}, {address.country}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Tooltip content="Edit">
                                                <Button isIconOnly size="sm" variant="light" onClick={() => handleOpenModal(address)}>
                                                    <Edit3 className="w-4 h-4 text-gray-400 hover:text-blue-500" />
                                                </Button>
                                            </Tooltip>
                                            {!address.isDefault && (
                                                <Tooltip content="Set as Default">
                                                    <Button isIconOnly size="sm" variant="light" onClick={() => setDefaultAddress.mutate(address.id)}>
                                                        <Star className="w-4 h-4 text-gray-400 hover:text-yellow-500" />
                                                    </Button>
                                                </Tooltip>
                                            )}
                                            <Tooltip content="Delete">
                                                <Button isIconOnly size="sm" variant="light" onClick={() => deleteAddress.mutate(address.id)}>
                                                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                                                </Button>
                                            </Tooltip>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {addresses?.length === 0 && (
                    <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-xl">
                        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">No saved addresses yet</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="blur">
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>{editingAddress ? 'Edit Address' : 'New Address'}</ModalHeader>
                            <ModalBody className="gap-4">
                                <Input
                                    label="Label"
                                    placeholder="e.g. Home, Office, Warehouse"
                                    value={formData.label}
                                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                />
                                <Input
                                    label="Address"
                                    placeholder="Street name and plot/house number"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                                <div className="flex gap-4">
                                    <Input
                                        label="City"
                                        placeholder="City"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    />
                                    <Input
                                        label="Country"
                                        placeholder="Country"
                                        value={formData.country}
                                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                    />
                                </div>
                                <Input
                                    label="Phone Number"
                                    placeholder="+256..."
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    startContent={<Phone className="w-4 h-4 text-gray-400" />}
                                />
                            </ModalBody>
                            <ModalFooter>
                                <Button variant="light" onPress={onClose}>Cancel</Button>
                                <Button
                                    color="primary"
                                    onClick={handleSubmit}
                                    isLoading={createAddress.isPending || updateAddress.isPending}
                                >
                                    {editingAddress ? 'Update' : 'Save'}
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </div>
    );
};
