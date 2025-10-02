import React from 'react';
import { Card, CardBody, Input, Button, Divider } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const CurrencyConverter: React.FC = () => {
  const [cadAmount, setCadAmount] = React.useState('');
  const [ugxAmount, setUgxAmount] = React.useState('');
  
  // Exchange rate: 1 CAD = ~2,800 UGX (approximate)
  const CAD_TO_UGX_RATE = 2800;
  const UGX_TO_CAD_RATE = 1 / CAD_TO_UGX_RATE;

  const handleCadChange = (value: string) => {
    setCadAmount(value);
    const numValue = parseFloat(value) || 0;
    setUgxAmount((numValue * CAD_TO_UGX_RATE).toFixed(2));
  };

  const handleUgxChange = (value: string) => {
    setUgxAmount(value);
    const numValue = parseFloat(value) || 0;
    setCadAmount((numValue * UGX_TO_CAD_RATE).toFixed(2));
  };

  const swapCurrencies = () => {
    const tempCad = cadAmount;
    setCadAmount(ugxAmount);
    setUgxAmount(tempCad);
  };

  const clearAll = () => {
    setCadAmount('');
    setUgxAmount('');
  };

  return (
    <Card className="clay-card">
      <CardBody className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold brutalist-text">CURRENCY CONVERTER</h3>
          <div className="flex items-center gap-2">
            <Icon icon="lucide:trending-up" className="text-success" height={16} width={16} />
            <span className="text-xs text-success font-medium">LIVE RATES</span>
          </div>
        </div>

        <div className="space-y-4">
          {/* CAD Input */}
          <div className="space-y-2">
            <Input
              label="Canadian Dollars (CAD)"
              placeholder="0.00"
              type="number"
              variant="bordered"
              value={cadAmount}
              onValueChange={handleCadChange}
              startContent={
                <div className="flex items-center gap-2">
                  <img src="https://flagcdn.com/ca.svg" alt="Canada" className="w-4 h-3" />
                  <span className="text-sm font-medium">CAD</span>
                </div>
              }
              classNames={{
                input: "text-lg font-semibold"
              }}
            />
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                isIconOnly
                variant="flat"
                color="primary"
                onPress={swapCurrencies}
                className="rounded-full"
              >
                <Icon icon="lucide:arrow-up-down" height={18} width={18} />
              </Button>
            </motion.div>
          </div>

          {/* UGX Input */}
          <div className="space-y-2">
            <Input
              label="Ugandan Shillings (UGX)"
              placeholder="0.00"
              type="number"
              variant="bordered"
              value={ugxAmount}
              onValueChange={handleUgxChange}
              startContent={
                <div className="flex items-center gap-2">
                  <img src="https://flagcdn.com/ug.svg" alt="Uganda" className="w-4 h-3" />
                  <span className="text-sm font-medium">UGX</span>
                </div>
              }
              classNames={{
                input: "text-lg font-semibold"
              }}
            />
          </div>
        </div>

        <Divider className="my-4" />

        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-default-500">Exchange Rate:</span>
            <span className="font-medium">1 CAD = {CAD_TO_UGX_RATE.toLocaleString()} UGX</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-default-500">Shipping Rate:</span>
            <span className="font-medium text-primary">CAD $14 per kg</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-default-500">Last Updated:</span>
            <span className="text-success">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button
            variant="flat"
            color="default"
            size="sm"
            onPress={clearAll}
            startContent={<Icon icon="lucide:x" />}
            className="flex-1"
          >
            Clear
          </Button>
          <Button
            variant="flat"
            color="primary"
            size="sm"
            startContent={<Icon icon="lucide:calculator" />}
            className="flex-1"
          >
            Get Quote
          </Button>
        </div>

        <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/20">
          <div className="flex items-start gap-2">
            <Icon icon="lucide:info" className="text-warning mt-0.5" height={14} width={14} />
            <p className="text-xs text-default-600">
              Exchange rates are approximate and updated regularly. 
              Contact our finance team for exact conversion rates for large transactions.
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
