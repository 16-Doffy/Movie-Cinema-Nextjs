
import React from 'react';
import { render, screen } from '@testing-library/react';
import MyQRCode from '../src/components/UnitTest/MyQRCode';


describe('MyQRCode', () => {
  it('should render a QRCodeSVG', () => {
    const testValue = 'https://example.com';
    render(<MyQRCode value={testValue} />);
    
    const container = screen.getByTestId('qr-container');
    const svg = container.querySelector('svg');

    expect(container).toBeInTheDocument();
    expect(svg).toBeInTheDocument();

  });
});
