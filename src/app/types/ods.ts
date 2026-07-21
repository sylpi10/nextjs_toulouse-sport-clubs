export type ODSRecord = {
    id: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    fields: Record<string, any>;
};

export type ODSResponse = {
    total_count?: number;
    results?: ODSRecord[];
};