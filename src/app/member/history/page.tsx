'use client';

import { useState } from 'react';

import { Dropdown, DropdownButton } from 'react-bootstrap';

type Ticket = {
  id: number;
  movieName: string;
  date: string;
  time: string;
  seats: string[];
  theater: string;
  version: string;
  status: string;
  score: number;
};
const ticketHistory: Ticket[] = [
    {
      id: 1,
      movieName: 'Guardians of the Cosmos',
      date: '2024-06-10',
      time: '18:30',
      seats: ['A1', 'A2'],
      theater: 'TX Cine - London',
      version: '2D',
      status: 'Booked',
      score: 4.5,
    },
    {
      id: 2,
      movieName: 'The Last Sorcerer',
      date: '2023-09-15',
      time: '20:00',
      seats: ['B5'],
      theater: 'TX Cine - Manchester',
      version: '3D',
      status: 'Canceled',
      score: 4.0,
    },
  ];

const TicketHistoryTab = ({ selectedTab, hadTicket, handleClick }) => {
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredTickets = ticketHistory.filter(ticket =>
    filterStatus === 'All' ? true : ticket.status === filterStatus
  );

  

  return (
    
      <div className="rounded-lg shadow-md p-4 bg-gradient-to-r from-primary/20 to-accent/20 border-b border-border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-medium font-semibold text-foreground">Ticket Purchase History</h2>
          <Dropdown onSelect={(eventKey) => {
            if (eventKey) setFilterStatus(eventKey);
            }}>
            <Dropdown.Toggle id="dropdown-basic-button" variant="secondary">
                Status: {filterStatus}
            </Dropdown.Toggle>

            <Dropdown.Menu className="flex space-x-2">
                <Dropdown.Item eventKey="All">All</Dropdown.Item>
                <Dropdown.Item eventKey="Booked">Booked</Dropdown.Item>
                <Dropdown.Item eventKey="Canceled">Canceled</Dropdown.Item>
            </Dropdown.Menu>

            </Dropdown>
        </div>

        {hadTicket === 0 ? (
          <div className="text-center text-white-500">
            You have not purchased any tickets yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => handleClick(ticket.id.toString())}
                className="border p-3 rounded-md shadow-sm bg-background cursor-pointer"
              >
                <div className="text-base font-medium">{ticket.movieName}</div>
                <div className="text-sm">
                  <p><strong>Date:</strong> {ticket.date}</p>
                  <p><strong>Time:</strong> {ticket.time}</p>
                  <p><strong>Seats:</strong> {ticket.seats.join(', ')}</p>
                  <p><strong>Theater:</strong> {ticket.theater}</p>
                  <p><strong>Version:</strong> {ticket.version}</p>
                  <p><strong>Status:</strong> {ticket.status}</p>
                  <p><strong>Score:</strong> {ticket.score}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    
  );
};

export default TicketHistoryTab;
