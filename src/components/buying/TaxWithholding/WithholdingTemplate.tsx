// src/components/withholding/WithholdingTemplate.tsx
import React from 'react';

interface WithholdingTemplateProps {
    retentionDate: string | undefined;
    payerTaxId: number | undefined;
    payerName: string | undefined;
    beneficiaryName: string | undefined;
    beneficiaryTaxId: string | undefined;
    beneficiaryAddress: string | undefined;
    totalRetained: string | undefined;
    periodStart: string | undefined;
    periodEnd: string | undefined;
    // Add any additional fields as needed
}

const WithholdingTemplate: React.FC<WithholdingTemplateProps> = ({
    retentionDate,
    payerTaxId,
    payerName,
    beneficiaryName,
    beneficiaryTaxId,
    beneficiaryAddress,
    totalRetained,
    periodStart,
    periodEnd,
}) => {
    return (
        <div id="withholding-template" style={{ padding: '40px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ textAlign: 'center' }}>
                <h3>RÉPUBLIQUE TUNISIENNE</h3>
                <h4>MINISTÈRE DU PLAN ET DES FINANCES</h4>
                <p>DIRECTION GÉNÉRALE DU CONTRÔLE FISCAL</p>
            </div>
            <div style={{ textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold', margin: '20px 0' }}>
                CERTIFICAT DE RETENUE D’IMPÔT SUR LE REVENU <br />
                OU D’IMPÔT SUR LES SOCIÉTÉS
            </div>
            <p>
                <strong>Retenue effective le :</strong> {retentionDate}
            </p>
            <h4 style={{ textDecoration: 'underline', marginTop: '30px' }}>A - PERSONNE OU ORGANISME PAYEUR</h4>
            <table style={{ width: '100%', marginBottom: '20px' }}>
                <tbody>
                    <tr>
                        <td style={{ width: '40%', fontWeight: 'bold' }}>Matricule Fiscal / Identifiant Unique</td>
                        <td>{payerTaxId}</td>
                    </tr>
                    <tr>
                        <td style={{ fontWeight: 'bold' }}>Nom ou Raison Sociale</td>
                        <td>{payerName}</td>
                    </tr>
                    
                </tbody>
            </table>
            <h4 style={{ textDecoration: 'underline', marginTop: '30px' }}>B - RETENUES EFFECTUÉES SUR</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                <thead>
                    <tr>
                        <th style={{ border: '1px solid #000', backgroundColor: '#f0f0f0' }}>Nature / Désignation</th>
                        <th style={{ border: '1px solid #000', backgroundColor: '#f0f0f0' }}>Taux</th>
                        <th style={{ border: '1px solid #000', backgroundColor: '#f0f0f0' }}>Montant Brut (TND)</th>
                        <th style={{ border: '1px solid #000', backgroundColor: '#f0f0f0' }}>Montant Net (TND)</th>
                        <th style={{ border: '1px solid #000', backgroundColor: '#f0f0f0' }}>Montant Retenu (TND)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        {/* You may extend this section to map over an array of retention details */}
                        <td>{/* e.g. nature */}</td>
                        <td>{/* e.g. rate */}</td>
                        <td>{/* e.g. gross amount */}</td>
                        <td>{/* e.g. net amount */}</td>
                        <td>{/* e.g. retained amount */}</td>
                    </tr>
                </tbody>
            </table>
            <h4 style={{ textDecoration: 'underline', marginTop: '30px' }}>C - BÉNÉFICIAIRE</h4>
            <table style={{ width: '100%', marginBottom: '20px' }}>
                <tbody>
                    <tr>
                        <td style={{ width: '40%', fontWeight: 'bold' }}>Nom / Raison Sociale</td>
                        <td>{beneficiaryName}</td>
                    </tr>
                    <tr>
                        <td style={{ fontWeight: 'bold' }}>Matricule Fiscal / Identifiant Unique</td>
                        <td>{beneficiaryTaxId}</td>
                    </tr>
                    <tr>
                        <td style={{ fontWeight: 'bold' }}>Adresse</td>
                        <td>{beneficiaryAddress}</td>
                    </tr>
                </tbody>
            </table>
            <p>
                <strong>Certifie que le montant retenu est de :</strong> {totalRetained} TND
            </p>
            <p>
                <strong>Pour une période allant du :</strong> {periodStart} <strong>au :</strong> {periodEnd}
            </p>
            <div style={{ marginTop: '40px' }}>
                <p><strong>Signature et cachet :</strong></p>
                <p>{/* Signature graphic or space could be inserted here */}</p>
            </div>
            <div style={{ marginTop: '20px', fontStyle: 'italic', fontSize: '0.9rem' }}>
                * Ce document est établi conformément aux dispositions fiscales en vigueur.
            </div>
        </div>
    );
};

export default WithholdingTemplate;
