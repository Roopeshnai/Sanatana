/// <reference types="vitest" />
import "@testing-library/jest-dom";
import { render, fireEvent } from "@testing-library/svelte";
import ContentCard from "./ContentCard.svelte";

describe("ContentCard", () => {
  const mockContent = {
    id: 1,
    title: "Test Title",
    description: "Test Description",
    likes: 5,
    comments: [],
  };

  it("renders content title and description", () => {
    const { getByText } = render(ContentCard, {
      props: { content: mockContent },
    });
    expect(getByText("Test Title")).toBeInTheDocument();
    expect(getByText("Test Description")).toBeInTheDocument();
  });

  it("shows like button and increments likes on click (mocked)", async () => {
    const { getByLabelText, getByText } = render(ContentCard, {
      props: { content: mockContent },
    });
    const likeButton = getByLabelText("Like");
    // Mock fetch for like
    global.fetch = vi.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve({ success: true, data: { liked: true, likes: 6 } }),
      })
    ) as any;
    await fireEvent.click(likeButton);
    expect(getByText("6")).toBeInTheDocument();
  });

  it("shows error message if like fails", async () => {
    const { getByLabelText, getByText, findByText } = render(ContentCard, {
      props: { content: mockContent },
    });
    const likeButton = getByLabelText("Like");
    global.fetch = vi.fn(() => Promise.reject("API error")) as any;
    await fireEvent.click(likeButton);
    expect(await findByText(/error/i)).toBeInTheDocument();
  });

  it("shows comment section when toggled", async () => {
    const { getByLabelText, getByText } = render(ContentCard, {
      props: { content: mockContent },
    });
    const commentButton = getByLabelText("Show comments");
    await fireEvent.click(commentButton);
    expect(getByText("CommentSection")).toBeTruthy();
  });
});
