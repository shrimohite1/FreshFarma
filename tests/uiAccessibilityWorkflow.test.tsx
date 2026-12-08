import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuantityStepper } from '../src/components/ui/QuantityStepper';
import { SmartBasketModal } from '../src/components/ui/SmartBasketModal';
import { HeaderLogo } from '../src/components/ui/HeaderLogo';
import { SocietySelector } from '../src/components/ui/SocietySelector';
import { DesktopSearchBar } from '../src/components/ui/DesktopSearchBar';
import { FilterSwitchGroup } from '../src/components/ui/FilterSwitchGroup';
import { CartItemRow } from '../src/components/ui/CartItemRow';
import type { HousingSociety, ProduceItem } from '../src/types';

const dummySociety: HousingSociety = {
  id: 'greenwoods-pune',
  name: 'Greenwoods Palms Residency',
  locality: 'Baner',
  city: 'Pune',
  pinCode: '411045',
  registeredResidents: 450,
  ordersTodayCount: 38,
  targetTierOrders: 50,
  currentDiscountPercent: 10,
  unlockedNextTier: false,
  deliverySlots: [
    {
      id: 'slot-1',
      label: 'Morning Slot',
      timeRange: '6:30 AM - 8:00 AM',
      cutoffTime: '06:00 AM',
      isAvailable: true,
      ecoScoreBonus: '+10 Eco',
    },
  ],
  gateOptions: ['Gate 1', 'Gate 2'],
  societyCoordinatorName: 'Sunil K',
  societyCoordinatorContact: '9876543210',
  co2SavedKg: 12,
};

const dummyProduce: ProduceItem = {
  id: 'prod-test-1',
  name: 'Organic Junnar Tomatoes',
  hindiName: 'Tamatar',
  marathiName: 'Tomato',
  description: 'Vine-ripened organic tomatoes',
  image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400',
  farmId: 'farm-shinde',
  farmName: 'Shinde Family Farm',
  farmLocation: 'Junnar, Pune',
  harvestDate: 'Today, 05:30 AM',
  shelfLifeDays: 3,
  pricePerUnit: 40,
  marketPrice: 55,
  unit: 'kg',
  currentStockKg: 80,
  isOrganic: true,
  pesticideFree: true,
  category: 'vegetables',
  rating: 4.9,
  reviewsCount: 142,
  lotNumber: 'FF-2026-TOM-01',
  grade: 'Grade A+',
  minOrderQty: 1,
  originDistanceKm: 42,
  storageTip: 'Store in cool ventilated basket',
  nutritionalFacts: {
    calories: '18 kcal',
    vitamins: 'Vitamin C, K',
    fiber: '1.2g',
    waterContent: '95%',
  },
};

describe('FreshFarma UI Accessibility & Interaction Workflows', () => {
  it('renders QuantityStepper with "+ Add" initially and switches to - 1 + on click', () => {
    const StepperHost = () => {
      const [qty, setQty] = useState(0);
      return (
        <QuantityStepper
          produceName={dummyProduce.name}
          qtyInCart={qty}
          justAdded={false}
          onAdd={() => setQty(1)}
          onUpdateQty={(_e, next) => setQty(next)}
        />
      );
    };

    render(<StepperHost />);
    const addButton = screen.getByRole('button', {
      name: `Add ${dummyProduce.name} to basket`,
    });
    expect(addButton).not.toBeNull();

    fireEvent.click(addButton);

    const minusButton = screen.getByRole('button', {
      name: `Decrease ${dummyProduce.name} quantity`,
    });
    const plusButton = screen.getByRole('button', {
      name: `Increase ${dummyProduce.name} quantity`,
    });
    expect(minusButton).not.toBeNull();
    expect(plusButton).not.toBeNull();
    expect(screen.getByText('1')).not.toBeNull();

    fireEvent.click(plusButton);
    expect(screen.getByText('2')).not.toBeNull();

    fireEvent.click(minusButton);
    expect(screen.getByText('1')).not.toBeNull();
  });

  it('renders HeaderLogo with descriptive accessible label', () => {
    render(
      <HeaderLogo brandName="FreshFarma" isDefaultBrand={true} onHomeClick={() => {}} />
    );
    const logoButton = screen.getByRole('button', {
      name: 'FreshFarma Marketplace Home',
    });
    expect(logoButton).not.toBeNull();
  });

  it('renders SocietySelector with aria-expanded and dropdown options', () => {
    const SelectorHost = () => {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <SocietySelector
          societies={[dummySociety]}
          currentSociety={dummySociety}
          isOpen={isOpen}
          label="Select Society"
          onToggle={() => setIsOpen((prev) => !prev)}
          onSelect={() => setIsOpen(false)}
        />
      );
    };

    render(<SelectorHost />);
    const button = screen.getByRole('button', {
      name: /Select delivery housing society/i,
    });
    expect(button.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Select Society')).not.toBeNull();
  });

  it('renders DesktopSearchBar with label and clears on clear click', () => {
    const SearchHost = () => {
      const [query, setQuery] = useState('spinach');
      const ref = React.createRef<HTMLInputElement>();
      return (
        <DesktopSearchBar
          searchInputRef={ref}
          searchQuery={query}
          onChangeQuery={setQuery}
        />
      );
    };

    render(<SearchHost />);
    const input = screen.getByRole('searchbox', {
      name: 'Search fresh produce by name or farm origin',
    }) as HTMLInputElement;
    expect(input.value).toBe('spinach');

    const clearButton = screen.getByRole('button', { name: 'Clear search input' });
    fireEvent.click(clearButton);
    expect(input.value).toBe('');
  });

  it('renders FilterSwitchGroup with aria switches and item counts', () => {
    const FilterHost = () => {
      const [organic, setOrganic] = useState(false);
      return (
        <FilterSwitchGroup
          onlyOrganic={organic}
          onToggleOrganic={() => setOrganic((p) => !p)}
          onlyPesticideFree={false}
          onTogglePesticideFree={() => {}}
          sortBy="freshest"
          onChangeSort={() => {}}
          displayCount={12}
        />
      );
    };

    render(<FilterHost />);
    const organicSwitch = screen.getByRole('switch', { name: 'Filter Organic Only produce' });
    expect(organicSwitch.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(organicSwitch);
    expect(organicSwitch.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(/Showing/i)).not.toBeNull();
    expect(screen.getByText('12')).not.toBeNull();
  });

  it('closes SmartBasketModal on Escape key and masks PII in diet preferences', () => {
    let closed = false;
    render(
      <SmartBasketModal
        isOpen={true}
        onClose={() => {
          closed = true;
        }}
        produceList={[dummyProduce]}
        onApplyBasket={() => {}}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    const prefInput = screen.getByPlaceholderText(/e\.g\. Extra salad greens/i);
    fireEvent.change(prefInput, {
      target: { value: 'Drop at gate and call +91 98221 54321' },
    });
    expect(screen.getByText(/Shielded:/i)).not.toBeNull();
    expect(screen.getByText(/\[PHONE_1\]/i)).not.toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closed).toBe(true);
  });

  it('renders CartItemRow with integer-paise prices and accessible stepper buttons', () => {
    let removed = false;
    let nextQty = 0;
    render(
      <CartItemRow
        item={{ produce: dummyProduce, quantity: 2 }}
        onUpdateQty={(_id, q) => {
          nextQty = q;
        }}
        onRemove={() => {
          removed = true;
        }}
      />
    );

    expect(screen.getByText('Organic Junnar Tomatoes')).not.toBeNull();
    expect(screen.getByText('₹80')).not.toBeNull(); // 40 * 2 = 80

    const removeBtn = screen.getByRole('button', {
      name: `Remove ${dummyProduce.name} from basket`,
    });
    fireEvent.click(removeBtn);
    expect(removed).toBe(true);

    const incBtn = screen.getByRole('button', {
      name: `Increase quantity for ${dummyProduce.name}`,
    });
    fireEvent.click(incBtn);
    expect(nextQty).toBe(3);
  });
});
