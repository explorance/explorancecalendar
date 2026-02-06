import { useEvents } from '../../contexts/EventContext';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Filter, X } from 'lucide-react';

interface FilterBarProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
}

export function FilterBar({ selectedTags, onTagsChange }: FilterBarProps) {
  const { events } = useEvents();

  // Get unique tags from all events
  const allTags = Array.from(new Set(events.flatMap(event => event.tags))).sort();

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter(t => t !== tag));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const clearFilters = () => {
    onTagsChange([]);
  };

  if (allTags.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <h3 className="font-medium text-gray-900">Filter by Tags</h3>
        </div>
        {selectedTags.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {allTags.map(tag => (
          <Badge
            key={tag}
            variant={selectedTags.includes(tag) ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}
