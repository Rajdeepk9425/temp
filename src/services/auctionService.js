export const updateAuctionStatus = (auctions) => {
  const now = new Date();

  return auctions.map(a => {
    if (a.status === "Ongoing" && new Date(a.endDate) <= now) {
      return { ...a, status: "Closed" };
    }
    return a;
  });
};
