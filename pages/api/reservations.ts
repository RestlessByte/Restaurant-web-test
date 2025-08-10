import fs from 'fs';
import path from 'path';
import { NextApiRequest, NextApiResponse } from 'next';

const filePath = path.join(process.cwd(), 'data', 'reservations.json');

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const data = fs.readFileSync(filePath, 'utf8');
    res.status(200).json(JSON.parse(data));
  } 
  else if (req.method === 'POST') {
    const reservation = req.body;
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    data.push(reservation);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    res.status(201).json(reservation);
  }
  else if (req.method === 'DELETE') {
    const { id } = req.query;
    let data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    data = data.filter((r: any) => r.id !== id);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    res.status(200).json({ message: 'Deleted' });
  }
}
