import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { PartnerForm } from './PartnerForm';

export const AddPartner: React.FC = () => {
  const { onReloadPartner } = useOutletContext<any>();
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto py-2">
      <PartnerForm 
        onClose={() => navigate('/partners/list')}
        onSuccess={() => {
          if (onReloadPartner) onReloadPartner();
          navigate('/partners/list');
        }}
      />
    </div>
  );
};
