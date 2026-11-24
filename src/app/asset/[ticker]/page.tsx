import React from 'react';
import { ASSETS_DATA } from '@/data/assetsData';
import AssetDetailClient from './AssetDetailClient';

export function generateStaticParams() {
  return Object.keys(ASSETS_DATA).map((ticker) => ({
    ticker,
  }));
}

export default function AssetDetailPage() {
  return <AssetDetailClient />;
}
