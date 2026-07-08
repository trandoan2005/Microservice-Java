import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, MessageCircle } from 'lucide-react';

interface Review {
  id: number;
  userId: number;
  userName: string;
  userPhone: string;
  sportFieldId: number;
  sportFieldName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface ReviewStats {
  averageRating: number;
  reviewCount: number;
}

interface ReviewListProps {
  sportFieldId: number;
}

const ReviewList: React.FC<ReviewListProps> = ({ sportFieldId }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchReviews();
    fetchStats();
  }, [sportFieldId, page]);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/reviews/field/${sportFieldId}?page=${page}&size=5`
      );
      setReviews(response.data.content);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/reviews/field/${sportFieldId}/stats`
      );
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="text-center py-4">Đang tải đánh giá...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      {stats && (
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-3xl font-bold">{stats.averageRating?.toFixed(1) || 'N/A'}</div>
              <div className="text-sm text-gray-600">Điểm trung bình</div>
            </div>
            <div>
              {renderStars(Math.round(stats.averageRating || 0))}
              <div className="text-sm text-gray-600 mt-1">{stats.reviewCount} đánh giá</div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <p className="text-center text-gray-500">Chưa có đánh giá nào</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border rounded-lg p-4 bg-white hover:shadow-md transition">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold">{review.title}</h4>
                  <p className="text-sm text-gray-600">{review.userName}</p>
                </div>
                <div className="flex gap-2">
                  {renderStars(review.rating)}
                </div>
              </div>
              <p className="text-gray-700 mb-2">{review.comment}</p>
              <p className="text-xs text-gray-500">
                {new Date(review.createdAt).toLocaleDateString('vi-VN')}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewList;
