import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { billService } from '../services'
import api from '../services/api'

const Invoice = () => {
  const { id } = useParams()
  const [bill, setBill] = useState(null)
  const [hospitalInfo, setHospitalInfo] = useState({
    name: 'Hospital Management System',
    address: '',
    phone: '',
    email: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchInvoiceData = async () => {
      try {
        const [billRes, infoRes] = await Promise.allSettled([
          billService.getBill(id),
          api.get('/settings/public')
        ])
        if (billRes.status === 'fulfilled' && billRes.value?.success) {
          setBill(billRes.value.data)
        }
        if (infoRes.status === 'fulfilled' && infoRes.value?.data?.success && infoRes.value.data.data) {
          setHospitalInfo((prev) => ({ ...prev, ...infoRes.value.data.data }))
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchInvoiceData()
  }, [id])

  const downloadPDF = () => {
    const doc = new jsPDF()
    const hospitalName = hospitalInfo.name || 'Hospital Management System'

    doc.setFontSize(22)
    doc.setTextColor(37, 99, 235)
    doc.text(hospitalName, 105, 18, { align: 'center' })

    let yOffset = 25
    const contactLine = [hospitalInfo.address, hospitalInfo.phone, hospitalInfo.email].filter(Boolean).join(' | ')
    if (contactLine) {
      doc.setFontSize(9)
      doc.setTextColor(100, 116, 139)
      doc.text(contactLine, 105, yOffset, { align: 'center' })
      yOffset += 10
    }

    doc.setFontSize(16)
    doc.setTextColor(15, 23, 42)
    doc.text('INVOICE', 105, yOffset + 4, { align: 'center' })

    doc.setFontSize(11)
    doc.setTextColor(100, 116, 139)
    doc.text(`Bill Number: ${bill.billNumber}`, 20, yOffset + 18)
    doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString()}`, 20, yOffset + 25)

    doc.text('Patient Details:', 20, yOffset + 38)
    doc.setFont(undefined, 'bold')
    doc.setTextColor(15, 23, 42)
    doc.text(`Name: ${bill.patient?.name || 'Patient'}`, 20, yOffset + 45)
    doc.text(`Phone: ${bill.patient?.phone || 'N/A'}`, 20, yOffset + 52)
    doc.setFont(undefined, 'normal')

    const tableData = bill.items.map(item => [
      item.description,
      item.quantity,
      `Rs. ${item.unitPrice}`,
      `Rs. ${item.total}`
    ])

    doc.autoTable({
      startY: yOffset + 60,
      head: [['Description', 'Qty', 'Unit Price', 'Total']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }
    })

    const finalY = doc.lastAutoTable.finalY + 10
    doc.text(`Subtotal: Rs. ${bill.subtotal}`, 140, finalY)
    doc.text(`Tax: Rs. ${bill.tax}`, 140, finalY + 8)
    doc.text(`Discount: Rs. ${bill.discount}`, 140, finalY + 16)
    doc.setFont(undefined, 'bold')
    doc.text(`Total: Rs. ${bill.totalAmount}`, 140, finalY + 28)
    doc.text(`Paid: Rs. ${bill.paidAmount}`, 140, finalY + 36)
    doc.text(`Balance: Rs. ${bill.balance}`, 140, finalY + 44)

    doc.save(`Invoice-${bill.billNumber}.pdf`)
  }

  if (loading) return <p style={{ padding: '40px', textAlign: 'center' }}>Loading invoice...</p>
  if (!bill) return <p style={{ padding: '40px', textAlign: 'center' }}>Bill not found</p>

  const contactParts = [hospitalInfo.address, hospitalInfo.phone, hospitalInfo.email].filter(Boolean)

  return (
    <div style={{ padding: '24px', background: '#f1f5f9', minHeight: '100vh' }}>
      <div style={{ background: 'white', maxWidth: '820px', margin: '0 auto', padding: '40px', borderRadius: '14px', boxShadow: '0 4px 20px rgba(15,23,42,0.08)', border: '1px solid #e2e8f0' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px', borderBottom: '3px solid #2563eb', paddingBottom: '20px' }}>
          <h1 style={{ fontSize: '2.1rem', color: '#0f172a', margin: '0 0 6px' }}>{hospitalInfo.name || 'Hospital Management System'}</h1>
          {contactParts.length > 0 && (
            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0 0 12px' }}>{contactParts.join(' · ')}</p>
          )}
          <span style={{ display: 'inline-block', padding: '4px 16px', borderRadius: '999px', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: '0.95rem', letterSpacing: '0.06em' }}>
            TAX INVOICE
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
          <div>
            <p style={{ margin: '4px 0', color: '#334155' }}><strong>Bill Number:</strong> {bill.billNumber}</p>
            <p style={{ margin: '4px 0', color: '#334155' }}><strong>Date:</strong> {new Date(bill.createdAt).toLocaleDateString()}</p>
          </div>
          <div>
            <p style={{ margin: '4px 0', color: '#334155' }}><strong>Payment Status:</strong> {bill.paymentStatus}</p>
            <p style={{ margin: '4px 0', color: '#334155' }}><strong>Method:</strong> {bill.paymentMethod || 'Cash'}</p>
          </div>
        </div>

        <div style={{ marginBottom: '28px', padding: '18px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 10px', color: '#0f172a', fontSize: '1rem' }}>Patient Details</h3>
          <p style={{ margin: '4px 0', color: '#334155' }}><strong>Name:</strong> {bill.patient?.name || 'Patient'}</p>
          <p style={{ margin: '4px 0', color: '#334155' }}><strong>Phone:</strong> {bill.patient?.phone || '—'}</p>
          <p style={{ margin: '4px 0', color: '#334155' }}><strong>Email:</strong> {bill.patient?.email || '—'}</p>
        </div>

        <table style={{ width: '100%', marginBottom: '28px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#0f172a', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Qty</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>Unit Price</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '12px', color: '#0f172a' }}>{item.description}</td>
                <td style={{ padding: '12px', textAlign: 'center', color: '#475569' }}>{item.quantity}</td>
                <td style={{ padding: '12px', textAlign: 'right', color: '#475569' }}>₹{item.unitPrice}</td>
                <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>₹{item.total}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ textAlign: 'right', marginBottom: '28px', lineHeight: 1.8 }}>
          <p style={{ margin: 0, color: '#475569' }}><strong>Subtotal:</strong> ₹{bill.subtotal}</p>
          <p style={{ margin: 0, color: '#475569' }}><strong>Tax:</strong> ₹{bill.tax}</p>
          <p style={{ margin: 0, color: '#475569' }}><strong>Discount:</strong> ₹{bill.discount}</p>
          <p style={{ margin: '6px 0 0', fontSize: '1.25rem', color: '#2563eb' }}><strong>Total Amount:</strong> ₹{bill.totalAmount}</p>
          <p style={{ margin: 0, color: '#15803d' }}><strong>Paid Amount:</strong> ₹{bill.paidAmount}</p>
          <p style={{ margin: 0, color: '#dc2626' }}><strong>Balance:</strong> ₹{bill.balance}</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => window.print()} style={{ flex: 1, padding: '13px', background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' }}>
            Print Invoice
          </button>
          <button onClick={downloadPDF} style={{ flex: 2, padding: '13px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' }}>
            Download PDF
          </button>
        </div>
      </div>
    </div>
  )
}

export default Invoice
