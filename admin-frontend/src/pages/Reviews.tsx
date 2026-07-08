import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Star, AlertCircle } from 'lucide-react';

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

const ReviewsManagement: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filterFieldId, setFilterFieldId] = useState('');

  useEffect(() => {
    fetchReviews();
  }, [page, filterFieldId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const url = filterFieldId
        ? `${import.meta.env.VITE_API_URL}/reviews/field/${filterFieldId}?page=${page}&size=10`
        : `${import.meta.env.VITE_API_URL}/reviews?page=${page}&size=10`;

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      setReviews(response.data.content || response.data);
      setTotalPages(response.data.totalPages || 1);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi tải đánh giá');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa đánh giá này?')) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/reviews/${reviewId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      setReviews(reviews.filter((r) => r.id !== reviewId));
    } catch (err) {
      alert('Lỗi khi xóa đánh giá');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  if (loading && reviews.length === 0) {
    return <div className="text-center py-8">Đang tải...</div>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold mb-6">Quản lý Đánh giá</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg border">
        <label className="block text-sm font-medium mb-2">Lọc theo sân</label>
        <input
          type="number"
          value={filterFieldId}
          onChange={(e) => {
            setFilterFieldId(e.target.value);
            setPage(0);
          }}
          placeholder="Nhập ID sân (để trống để xem tất cả)"
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Khách hàng</th>
              <th className="px-4 py-3 text-left font-semibold">Sân</th>
              <th className="px-4 py-3 text-left font-semibold">Tiêu đề</th>
              <th className="px-4 py-3 text-left font-semibold">Đánh giá</th>
              <th className="px-4 py-3 text-left font-semibold">Ngày</th>
              <th className="px-4 py-3 text-left font-semibold">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                  Không có đánh giá nào
                </td>
              </tr>
            ) : (
              reviews.map((review) => (
                <tr key={review.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{review.userName}</div>
                    <div className="text-xs text-gray-500">{review.userPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-blue-600">{review.sportFieldName}</td>
                  <td className="px-4 py-3 max-w-xs truncate" title={review.title}>
                    {review.title}
                  </td>
                  <td className="px-4 py-3">{renderStars(review.rating)}</td>
                  <td className="px-4 py-3 text-xs">
                    {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="text-red-600 hover:text-red-800 transition"
                      title="Xóa đánh giá"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Trước
          </button>
          <span className="px-4 py-2">
            Trang {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Tiếp
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewsManagement;
