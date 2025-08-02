import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ActorCard } from '../ActorCard';
import { Actor, Gender } from '@/api/modules/actors';

// Mocks
jest.mock('../../../../../utils/actorUtils.ts', () => ({
  getGenderInfo: (gender: string) => ({
    male: { icon: '♂', label: 'Male', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
    female: { icon: '♀', label: 'Female', color: 'bg-pink-500/20 text-pink-300 border-pink-500/40' },
    other: { icon: '⚧', label: 'Other', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' }
  }[gender] || { icon: '', label: '', color: '' }),
  getNationalityFlag: (nationality: string) => ({
    USA: '🇺🇸',
    UK: '🇬🇧',
    France: '🇫🇷',
    Japan: '🇯🇵'
  }[nationality] || '🌍'),
  calculateAge: (dob: string) => {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    return age;
  }
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => <img src={src} alt={alt} {...props} />
}));

jest.mock('@/lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
  formatDate: (date: string) =>
    new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}));

// Mock data
const baseActor: Actor = {
  id: 1,
  name: 'John Doe',
  stage_name: 'Johnny D',
  gender: Gender.MALE,
  date_of_birth: new Date('1985-06-15'),
  nationality: 'USA',
  biography: 'A talented actor known for his versatile roles in both drama and comedy films.',
  profile_image: 'https://example.com/john-doe.jpg',
  created_at: new Date('2023-01-01'),
  updated_at: new Date('2023-06-01'),
  is_deleted: false,
  movies: []
};

const mockProps = {
  actor: baseActor,
  index: 0,
  onEdit: jest.fn(),
  onDelete: jest.fn(),
  onView: jest.fn(),
  onRestore: jest.fn()
};

describe('ActorCard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders active actor with complete information', () => {
    render(<ActorCard {...mockProps} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Johnny D')).toBeInTheDocument();
    expect(screen.getByText(/years/)).toBeInTheDocument();
    expect(screen.getByText(/A talented actor/)).toBeInTheDocument();
    expect(screen.getByText('Male')).toBeInTheDocument();
    expect(screen.getByText('USA')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByTitle('Archive Actor')).toBeInTheDocument();
  });

  it('renders deleted actor with restore and delete buttons', () => {
    const deleted = { ...mockProps, actor: { ...baseActor, is_deleted: true } };
    render(<ActorCard {...deleted} />);
    expect(screen.getByText('Archived')).toBeInTheDocument();
    expect(screen.queryByText('Featured')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.getByTitle('Restore Actor')).toBeInTheDocument();
    expect(screen.getByTitle('Delete Permanently')).toBeInTheDocument();

    const card = screen.getByText('John Doe').closest('.glass-effect');
    expect(card).toHaveClass('border-orange-500/30', 'opacity-70');
  });

  it('handles missing optional fields gracefully', () => {
    const minimalActor: Actor = {
      ...baseActor,
      id: 2,
      name: 'Jane Smith',
      stage_name: undefined,
      biography: '',
      profile_image: '',
      gender: Gender.FEMALE,
      nationality: 'UK'
    };
    render(<ActorCard {...mockProps} actor={minimalActor} />);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.queryByText(/Stage:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/talented actor/)).not.toBeInTheDocument();
    expect(screen.getByText('Female')).toBeInTheDocument();
    expect(screen.getByText('UK')).toBeInTheDocument();
    expect(screen.getByText(/years/)).toBeInTheDocument();
    expect(screen.queryByAltText(/profile/i)).not.toBeInTheDocument();
  });

  it('calls all callbacks correctly', () => {
    render(<ActorCard {...mockProps} />);

    fireEvent.click(screen.getByRole('button', { name: /view/i }));
    expect(mockProps.onView).toHaveBeenCalledWith(baseActor);

    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(mockProps.onEdit).toHaveBeenCalledWith(baseActor);

    fireEvent.click(screen.getByTitle('Archive Actor'));
    expect(mockProps.onDelete).toHaveBeenCalledWith(baseActor, 'soft');

    const deleted = { ...mockProps, actor: { ...baseActor, is_deleted: true } };
    render(<ActorCard {...deleted} />);
    fireEvent.click(screen.getByTitle('Restore Actor'));
    expect(mockProps.onRestore).toHaveBeenCalledWith(deleted.actor);

    fireEvent.click(screen.getByTitle('Delete Permanently'));
    expect(mockProps.onDelete).toHaveBeenCalledWith(deleted.actor, 'hard');
  });

  it('applies correct animation delay based on index', () => {
    const { rerender } = render(<ActorCard {...mockProps} index={2} />);
    const card = screen.getByText('John Doe').closest('.glass-effect');
    expect(card).toHaveStyle('animation-delay: 200ms');

    rerender(<ActorCard {...mockProps} index={5} />);
    expect(card).toHaveStyle('animation-delay: 500ms');
  });
});
